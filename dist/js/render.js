/* Gate Rush 1.7.2 (c) 2026 mrvk64. All rights reserved. */




































import {
WebGLRenderer, WebGLRenderTarget, Scene, PerspectiveCamera, Color, Fog, Vector2, Vector3, Vector4,
Mesh, InstancedMesh, CircleGeometry, PlaneGeometry, MeshBasicMaterial, CanvasTexture, DynamicDrawUsage,
ColorManagement, SRGBTransfer, MeshDepthMaterial, RGBADepthPacking, FrontSide, BackSide, DoubleSide,
DirectionalLight, HemisphereLight, PointLight,
SRGBColorSpace, NoColorSpace, ACESFilmicToneMapping, PCFSoftShadowMap, PCFShadowMap,
RepeatWrapping, ClampToEdgeWrapping, LinearFilter, LinearMipmapLinearFilter, HalfFloatType, UnsignedByteType,
} from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { OutputShader } from 'three/addons/shaders/OutputShader.js';
import { clamp, lerp, lerpExp, ease, mulberry32, isIOS, warnOnce } from './util.js';
import { WORLD, QUALITY_TIERS, RENDER, PALETTE, GATE_RULES, JUICE, STRINGS, WEAPONS, GEAR, DISTRICTS, NIGHT, NIGHT_DISTRICTS } from './data.js';
import { detectTier, maxAutoTierFor, isSoftwareGpu } from './engine.js';
import { MaterialLibrary } from './materials.js';
import { Environment } from './environment.js';
import { installNightChunks, NightSystem, applyVariant, variantFor } from './night.js';

export { MaterialLibrary } from './materials.js';
export { Environment } from './environment.js';
export { NIGHT_UNIFORM, EYE_FRAG } from './night.js';




const DEG = Math.PI / 180;
const TIER_LOW = QUALITY_TIERS.order[0];
const BLOB_CAP = RENDER.blobShadow.capacity;
const SCROLL_RESET_M = WORLD.segmentLength;
const FOV_EPS = 1e-4;
const PROBE_ATTRS = Object.freeze({ failIfMajorPerformanceCaveat: false });



const PROBE_CAVEAT_ATTRS = Object.freeze({ failIfMajorPerformanceCaveat: true });

const RS_MIN_BACKING_PX = QUALITY_TIERS.renderScale.minBackingPx;

const GENERIC_GPU = /^(WebKit WebGL|Mozilla|WebGL( ?2)?|Generic Renderer)$/i;


const POINT_LIGHT_DISTANCE = RENDER.pointLights.distance;
const POINT_LIGHT_DECAY = RENDER.pointLights.decay;
const BLOB_Y = RENDER.blobShadow.y;



const FRAMING = Object.freeze({ bottomNdc: 0.8, topNdc: 0.62, backMaxM: 8, maxPullM: 8, solveIters: 10, easeRate: 3 });

const TIER_COMMIT_FALLBACK_MS = 3000;

const WARM_CHUNK = 6;
const WARM_LAYER = 31;





const OVERLAY_LAYER = 30;

const TIER_COMPILE = Object.freeze({ newPerFrame: 1, budgetMs: 6, pollMs: 16, touchPerTick: 3 });






const COMPILE_STAND = {
isMesh: false, isPoints: false, isLine: false, isSprite: false, isLight: false, isInstancedMesh: false,
isBatchedMesh: false, isSkinnedMesh: false, visible: true,
material: null, geometry: null, instanceColor: null, morphTexture: null, _colorsTexture: null,
parent: null, children: [],
traverse(cb) { cb(this); },
traverseVisible(cb) { cb(this); },
};

function varyMaterials(ms, v) {
if (Array.isArray(ms)) { for (let i = 0; i < ms.length; i++) applyVariant(ms[i], v); } else applyVariant(ms, v);
}


function compileStandIn(o, over, parent) {
const s = COMPILE_STAND;
s.isMesh = o.isMesh === true; s.isPoints = o.isPoints === true; s.isLine = o.isLine === true; s.isSprite = o.isSprite === true;
s.isInstancedMesh = o.isInstancedMesh === true; s.isBatchedMesh = o.isBatchedMesh === true; s.isSkinnedMesh = o.isSkinnedMesh === true;
s.material = over || o.material || null;
s.geometry = o.geometry || null;
s.instanceColor = o.instanceColor !== undefined ? o.instanceColor : null;
s.morphTexture = o.morphTexture !== undefined ? o.morphTexture : null;
s._colorsTexture = o._colorsTexture !== undefined ? o._colorsTexture : null;
s.parent = parent;
return s;
}



const WARMUP_COMPILE = Object.freeze({ newPerFrame: 8, budgetMs: 16, pollMs: 8, touchPerTick: 8 });
const WARMUP_DRAW_MS = 16;
const WARMUP_SPLIT = 0.6;
const WARMUP_DRAW_END = 0.97;
const COMPILE_ISSUE_SHARE = 0.8;
const PAINT_YIELD_FALLBACK_MS = 100;
const PAINT_SLICE_MS = 16;

const SHADOW_SIDE = Object.freeze({ [FrontSide]: BackSide, [BackSide]: FrontSide, [DoubleSide]: DoubleSide });

const BLOOM_KERNEL_GROW = 1;
const BLOOM_SIGMA_PER_RADIUS = 1 / 3;
const MAT_SAMPLE_FRAMES = 30;
const BLOOM_MIPS_DEFAULT = 5;


const DIV_SHAPE = Object.freeze({ barW: 0.7, barH: 0.12, dot: 0.24, gap: 0.13 });






const DS_SUN_COL = 0;
const DS_SUN_I = 3;
const DS_SUN_OFF = 4;
const DS_SUN_TAZ = 7;
const DS_HEMI_SKY = 8;
const DS_HEMI_GND = 11;
const DS_HEMI_I = 14;
const DS_HEMI_TITLE = 15;
const DS_FOG = 16;
const DS_EXPOSURE = 19;
const DS_BLOOM_S = 20;
const DS_BLOOM_R = 21;
const DS_SH_TINT = 22;
const DS_SH_MIX = 25, DS_SH_LUMA = 26;
const DS_HI_TINT = 27;
const DS_HI_MIX = 30, DS_HI_LUMA = 31;
const DS_SAT = 32, DS_VIG = 33, DS_VIG_A = 34, DS_VIG_B = 35;
const DS_ROAD = 36;
const DS_EYES = 39;
const DS_N = 40;

function finiteOr(v, f) { return Number.isFinite(v) ? v : f; }


function setScalar(u, v) { if (u.value !== v) u.value = v; }
function packColor(out, o, hex, c) { c.setHex(hex); out[o] = c.r; out[o + 1] = c.g; out[o + 2] = c.b; }


function packDistrict(d, out, c) {
const S = d.sun, H = d.hemi, G = d.grade, V = G.vignette, o = S.offset;
packColor(out, DS_SUN_COL, S.color, c);
out[DS_SUN_I] = S.intensity;
out[DS_SUN_OFF] = o[0]; out[DS_SUN_OFF + 1] = o[1]; out[DS_SUN_OFF + 2] = o[2];
out[DS_SUN_TAZ] = finiteOr(S.titleAzimuthDeg, 0);
packColor(out, DS_HEMI_SKY, H.sky, c);
packColor(out, DS_HEMI_GND, H.ground, c);
out[DS_HEMI_I] = H.intensity;
out[DS_HEMI_TITLE] = finiteOr(H.title, H.intensity);
packColor(out, DS_FOG, d.fog.color, c);
out[DS_EXPOSURE] = d.exposure;
out[DS_BLOOM_S] = d.bloom.strength;
out[DS_BLOOM_R] = d.bloom.radius;
packColor(out, DS_SH_TINT, G.shadowTint, c);
out[DS_SH_MIX] = G.shadowMix; out[DS_SH_LUMA] = G.shadowLuma;
packColor(out, DS_HI_TINT, G.highlightTint, c);
out[DS_HI_MIX] = G.highlightMix; out[DS_HI_LUMA] = G.highlightLuma;
out[DS_SAT] = G.saturation; out[DS_VIG] = V.strength; out[DS_VIG_A] = V.a; out[DS_VIG_B] = V.b;
packColor(out, DS_ROAD, d.road.asphalt, c);
out[DS_EYES] = d.zombie.eyesEmissive;
return out;
}





function lightYz(ox, oy, oz) {
const ol = Math.hypot(ox, oy, oz) || 1;
const zx = ox / ol, zy = oy / ol, zz = oz / ol;
let xx = zz, xz = -zx;
const xl = Math.hypot(xx, 0, xz) || 1;
xx /= xl; xz /= xl;
return -zy * xx;
}




const _v3 = new Vector3();
const _v2 = new Vector2();
const _look = new Vector3();
const _shake = { x: 0, y: 0, roll: 0 };


function hexCss(hex) { return '#' + (hex >>> 0).toString(16).padStart(6, '0'); }


function verticalFov(hFovDeg, aspect, range) {
const a = aspect > 0 ? aspect : 1;
const v = 2 * Math.atan(Math.tan(hFovDeg * DEG * 0.5) / a) / DEG;
return clamp(v, range[0], range[1]);
}




function framingGap(e, py, pz, uy, uz, zBack, zFar, dB, dT) {
const cy = py + uy * e, cz = pz + uz * e;
return (Math.atan2(cy, cz - zBack) - dB) - (Math.atan2(cy, cz - zFar) + dT);
}



function theatreNow(time) {
if (!time) return 0;
return Number.isFinite(time.theatre) ? time.theatre : time.now;
}


function approach(cur, target, step) {
if (cur < target) return Math.min(target, cur + step);
if (cur > target) return Math.max(target, cur - step);
return cur;
}


function resolveReducedMotion(value) {
if (value === true || value === false) return value;
try {
if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
return !!(mq && mq.matches);
}
} catch (_) { }
return false;
}


function deviceMemoryGB() {
try {
if (typeof navigator !== 'undefined' && navigator && typeof navigator.deviceMemory === 'number') return navigator.deviceMemory;
} catch (_) { }
return null;
}


function devicePixelRatio() {
try {
if (typeof window !== 'undefined' && window && window.devicePixelRatio > 0) return window.devicePixelRatio;
} catch (_) { }
return 1;
}


function readGpuString(gl) {
let s = null;
try {
const ext = gl.getExtension('WEBGL_debug_renderer_info');
if (ext) s = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
} catch (_) { s = null; }
if (typeof s !== 'string' || s.length === 0) {
s = null;
try {
const r = gl.getParameter(gl.RENDERER);
if (typeof r === 'string' && r.length > 0 && !GENERIC_GPU.test(r.trim())) s = r;
} catch (_) { s = null; }
}
return s;
}








function probeWebGL2() {
let gl = null;
let caveat = false;
for (let pass = 0; pass < 2 && !gl; pass++) {
let canvas = null;
try { canvas = document.createElement('canvas'); } catch (_) { return { ok: false, gpu: null, caveat: false }; }
try { gl = canvas.getContext('webgl2', pass === 0 ? PROBE_CAVEAT_ATTRS : PROBE_ATTRS); } catch (_) { gl = null; }
if (gl && pass === 1) caveat = true;
}
if (!gl) return { ok: false, gpu: null, caveat: false };
const gpu = readGpuString(gl);
try {
const lose = gl.getExtension('WEBGL_lose_context');
if (lose) lose.loseContext();
} catch (_) { }
return { ok: true, gpu, caveat };
}


function markRange(attr, range, start, count) {
range.start = start;
range.count = count;
const ranges = attr.updateRanges;
if (ranges.length === 0) ranges.push(range);
else if (ranges[0] === range && ranges.length === 1) { }
else { ranges.length = 0; ranges.push(range); }
attr.needsUpdate = true;
}








function buildGradeFrag() {
const src = OutputShader.fragmentShader;
const decl = 'uniform sampler2D tDiffuse;';
const i0 = src.indexOf(decl);
const i1 = src.indexOf('// color space');
if (i0 < 0 || i1 < 0 || i1 < i0) throw new Error('render: OutputShader source changed; GRADE_FRAG cannot be built');
const uniforms = `
    uniform vec3 uShadowTint; uniform float uShadowMix; uniform float uShadowLuma;
    uniform vec3 uHighTint; uniform float uHighMix; uniform float uHighLuma;
    uniform float uSat; uniform float uVignette; uniform float uVigA; uniform float uVigB; uniform float uDesat; uniform float uAspect;
  `;
const body = `
      // colour grade (GDD §15): teal shadows, warm highlights, saturation, game-over desaturation, vignette
      {
        vec3 rgb = gl_FragColor.rgb;
        float luma = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
        rgb = mix(rgb, rgb * uShadowTint * 2.0, uShadowMix * (1.0 - smoothstep(0.0, uShadowLuma, luma)));
        rgb = mix(rgb, rgb * uHighTint, uHighMix * smoothstep(uHighLuma, 1.0, luma));
        rgb = mix(vec3(luma), rgb, uSat);
        rgb = mix(rgb, vec3(luma), uDesat);
        rgb *= 1.0 - uVignette * smoothstep(uVigA, uVigB, length((vUv - 0.5) * vec2(uAspect, 1.0)) * 2.0);
        gl_FragColor.rgb = rgb;
      }
  `;
return src.slice(0, i0 + decl.length) + uniforms + src.slice(i0 + decl.length, i1) + body + '\n\t\t\t' + src.slice(i1);
}



export class GradeOutputPass extends OutputPass {
constructor() {
super();
const G = RENDER.grade;
this.material.fragmentShader = buildGradeFrag();
Object.assign(this.material.uniforms, {
uShadowTint: { value: new Color(G.shadowTint) }, uShadowMix: { value: G.shadowMix }, uShadowLuma: { value: G.shadowLuma },
uHighTint: { value: new Color(G.highlightTint) }, uHighMix: { value: G.highlightMix }, uHighLuma: { value: G.highlightLuma },
uSat: { value: G.saturation }, uVignette: { value: G.vignette.strength }, uVigA: { value: G.vignette.a }, uVigB: { value: G.vignette.b },
uDesat: { value: 0 }, uAspect: { value: 1 },
});
this.material.needsUpdate = true;
}




prime(renderer) {
if (!renderer || (this._outputColorSpace === renderer.outputColorSpace && this._toneMapping === renderer.toneMapping)) return;
if (renderer.toneMapping !== ACESFilmicToneMapping) return;
this._outputColorSpace = renderer.outputColorSpace;
this._toneMapping = renderer.toneMapping;
const d = {};
if (ColorManagement.getTransfer(this._outputColorSpace) === SRGBTransfer) d.SRGB_TRANSFER = '';
d.ACES_FILMIC_TONE_MAPPING = '';
this.material.defines = d;
this.material.needsUpdate = true;
}
}








class TierBloomPass extends UnrealBloomPass {
constructor(resolution, strength, radius, threshold, scale, mips) {
super(resolution, strength, radius, threshold);
this._scale = scale;
const n = Number.isFinite(mips) ? Math.max(1, Math.min(this.nMips, Math.floor(mips))) : this.nMips;
if (n < this.nMips) {
for (let i = n; i < this.nMips; i++) { this.renderTargetsHorizontal[i].dispose(); this.renderTargetsVertical[i].dispose(); }
this.renderTargetsHorizontal.length = n;
this.renderTargetsVertical.length = n;
const u = this.compositeMaterial.uniforms, last = this.renderTargetsVertical[n - 1].texture;
for (let i = n; i < this.nMips; i++) {
u['blurTexture' + (i + 1)].value = last;
this.bloomTintColors[i].set(0, 0, 0);
}
this.nMips = n;
}
}





getSeperableBlurMaterial(kernelRadius) {
const k = kernelRadius + BLOOM_KERNEL_GROW;
const m = super.getSeperableBlurMaterial(k);
const sigma = k * BLOOM_SIGMA_PER_RADIUS;
const c = m.uniforms.gaussianCoefficients.value;
for (let i = 0; i < c.length; i++) c[i] = Math.exp(-0.5 * i * i / (sigma * sigma));
return m;
}
setSize(width, height) {
super.setSize(Math.max(2, Math.round(width * this._scale)), Math.max(2, Math.round(height * this._scale)));
}



dispose() {
for (let i = 0; i < this.renderTargetsHorizontal.length; i++) this.renderTargetsHorizontal[i].dispose();
for (let i = 0; i < this.renderTargetsVertical.length; i++) this.renderTargetsVertical[i].dispose();
this.renderTargetBright.dispose();
for (let i = 0; i < this.separableBlurMaterials.length; i++) this.separableBlurMaterials[i].dispose();
this.compositeMaterial.dispose();
this.blendMaterial.dispose();
this.basic.dispose();
}
}


class CountingRenderPass extends RenderPass {
constructor(scene, camera) {
super(scene, camera);
this.callsAfter = 0;
}
render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
super.render(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
this.callsAfter = renderer.info.render.calls;
}
}









class OverlayRenderPass extends RenderPass {
constructor(scene, camera) {
super(scene, camera);
this.clear = false;
this.needsSwap = false;
this.calls = 0;
}
render(renderer, writeBuffer, readBuffer, deltaTime, maskActive) {
const cam = this.camera, scene = this.scene;
const mask = cam.layers.mask, autoWorld = scene.matrixWorldAutoUpdate;
const c0 = renderer.info.render.calls;
const sm = renderer.shadowMap, shadowAuto = sm.autoUpdate;
cam.layers.set(OVERLAY_LAYER);
scene.matrixWorldAutoUpdate = false;
sm.autoUpdate = false;
try {
super.render(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
} finally {
sm.autoUpdate = shadowAuto;
cam.layers.mask = mask;
scene.matrixWorldAutoUpdate = autoWorld;
this.calls = renderer.info.render.calls - c0;
}
}
}














const CANVAS_CPU = Object.freeze({ willReadFrequently: true });
function makeCanvas(w, h) {
if (typeof document === 'undefined') throw new Error('render: TextureFactory needs a DOM');
const c = document.createElement('canvas');
c.width = w; c.height = h;
return c;
}
function ctx2d(c) {
const g = c.getContext('2d', CANVAS_CPU);
if (!g) throw new Error('render: canvas 2d context unavailable');
return g;
}


function resetCtx(g, c) {
if (typeof g.reset === 'function') { g.reset(); return; }
g.setTransform(1, 0, 0, 1, 0, 0);
g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
g.lineWidth = 1; g.lineCap = 'butt'; g.lineJoin = 'miter';
g.textAlign = 'start'; g.textBaseline = 'alphabetic';
g.fillStyle = '#000000'; g.strokeStyle = '#000000';
g.clearRect(0, 0, c.width, c.height);
}

function probeAlpha(c, x, y) {
try {
const g = c.getContext('2d', CANVAS_CPU);
if (!g || (typeof g.isContextLost === 'function' && g.isContextLost())) return -1;
return g.getImageData(x, y, 1, 1).data[3];
} catch (_) { return -1; }
}
function rgbaCss(hex, a) { return 'rgba(' + ((hex >> 16) & 255) + ',' + ((hex >> 8) & 255) + ',' + (hex & 255) + ',' + a + ')'; }
function roundRectPath(g, x, y, w, h, r) {
r = Math.min(r, w * 0.5, h * 0.5);
g.beginPath();
g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
}

function nextFrame(fn) {
try {
if (typeof requestAnimationFrame === 'function') { requestAnimationFrame(() => fn()); return; }
} catch (_) { }
setTimeout(fn, 16);
}
function yieldFrame() {
return new Promise((resolve) => { if (typeof setTimeout === 'function') setTimeout(resolve, 0); else resolve(); });
}




function yieldPaint() {
return new Promise((resolve) => {
let done = false;
const finish = () => { if (!done) { done = true; resolve(); } };
try {
if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => { setTimeout(finish, 0); });
} catch (_) { }
if (typeof setTimeout === 'function') setTimeout(finish, PAINT_YIELD_FALLBACK_MS); else finish();
});
}

function hash3(ix, iy, o) {
let h = Math.imul(ix | 0, 0x27D4EB2D) ^ Math.imul(iy | 0, 0x165667B1) ^ Math.imul((o | 0) + 1, 0x9E3779B1);
h = Math.imul(h ^ (h >>> 15), 0x2C1B3C6D);
h = Math.imul(h ^ (h >>> 12), 0x297A2D39);
h ^= h >>> 15;
return (h >>> 0) / 4294967296;
}


function latticeNoise(lat, u, v, f) {
const x = u * f, y = v * f;
const xi = Math.floor(x), yi = Math.floor(y);
const fx = x - xi, fy = y - yi;
const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
const x0 = ((xi % f) + f) % f, x1 = (x0 + 1) % f, y0 = ((yi % f) + f) % f, y1 = (y0 + 1) % f;
const a = lat[y0 * f + x0], b = lat[y0 * f + x1], c = lat[y1 * f + x0], d = lat[y1 * f + x1];
return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
}


const OP_MAP = Object.freeze({
'-': RENDER.atlas.rows[1][1], 'x': RENDER.atlas.rows[1][2], '*': RENDER.atlas.rows[1][2], '/': RENDER.atlas.rows[1][3],
});



const SYMBOL_FROM_COL = RENDER.atlas.rows[1].length - 2;
const DIV_GLYPH = RENDER.atlas.rows[1][3];
const STAR_GLYPH = '\u2605', BOLT_GLYPH = '\u26A1';
const STAR_INNER = 0.45;
const STAR_FILL = 0.82;

const BOLT_PTS = Object.freeze([0.60, 0.00, 0.08, 0.58, 0.44, 0.58, 0.30, 1.00, 0.92, 0.36, 0.55, 0.36, 0.74, 0.00]);
const BOLT_ASPECT = 0.62;
const BOLT_FILL_H = 0.8;
const TEXT_PRESENTATION = '︎';




const ICON_COUNT = RENDER.icons.order.length;
const ICON_ROW2 = RENDER.icons.row2 || [];
const ICON_CELL = Math.floor(RENDER.textures.icons[0] / ICON_COUNT);
const ICON_DESIGN = 32;
const ICON_INSET = 0.5;
const GRAIN_TILE = 64;
const FACADE_GRAIN = 0.07;
const ICON_STROKE = 4;
const ICON_SEAM = 1.5;
const ICON_GUN_TILT = -0.6;
const ICON_FIT = 0.86;

const GLOW_STOPS = Object.freeze([0, 1, 0.22, 0.85, 0.55, 0.3, 1, 0]);
const PARTICLE_STOPS = Object.freeze([0, 1, 0.35, 0.75, 1, 0]);
const DUST_STOPS = Object.freeze([0, 1, 0.45, 0.4, 1, 0]);

export class TextureFactory {
constructor(ctx) {
this.ctx = ctx;
this.road = null; this.digitAtlas = null; this.glow = null; this.smoke = null; this.windows = null;
this.facade = null;
this.particle = null; this.muzzle = null; this.dust = null; this.icons = null;
this._all = [];
this._atlasCanvas = null;
this._iconsCanvas = null;
this._iconCache = new Map();
this._atlasWithFont = false;

this._recs = [];
this._roadRec = null; this._atlasRec = null;
this._divProbeX = 0; this._divProbeY = 0;
this._fontWaiting = false;
this.onRepaint = null;

this.repaints = 0; this.lastRepaint = ''; this.lastRepaintMs = 0;
this._listening = false;
this._onResume = () => { this._resumeCheck(); };
this._fontSet = null;
this._onFontsDone = () => {

if (!this._atlasWithFont && this._atlasRec && this._atlasRec.lostMask === 0 && this._recs.length && this._fontLoaded()) this._repaint(this._atlasRec, 'font');
};
}






async build(progressCb) {
const report = (t) => { if (typeof progressCb === 'function') { try { progressCb(t); } catch (_) { } } };
const fontWait = this._waitFont();
const T = RENDER.textures;
const steps = [
() => {
this._roadRec = this._record('road', [makeCanvas(T.road[0], T.road[1])], (c) => this._paintRoad(c[0]),
[{ repeat: true, mips: true, aniso: 1 }], 1, 1);
this.road = this._roadRec.texes[0];
},
() => {
this._atlasCanvas = makeCanvas(T.digitAtlas[0], T.digitAtlas[1]);

this._atlasRec = this._record('digitAtlas', [this._atlasCanvas], (c) => this._paintAtlas(c[0]),
[{ mips: true, premult: true, aniso: RENDER.atlas.anisotropy }], -1, -1);
this._setProbe(this._atlasRec, this._divProbeX, this._divProbeY);
this.digitAtlas = this._atlasRec.texes[0];
},
() => {
this.glow = this._discRecord('glow', T.glow[0], GLOW_STOPS);
this.particle = this._discRecord('particle', T.particle[0], PARTICLE_STOPS);
this.dust = this._discRecord('dust', T.dust[0], DUST_STOPS);
},
() => {
this.smoke = this._record('smoke', [makeCanvas(T.smoke[0], T.smoke[1])], (c) => this._paintSmoke(c[0]),
[{ repeat: true, mips: true, linear: true }], T.smoke[0] >> 1, T.smoke[1] >> 1, true).texes[0];
},
() => {
const W = T.windows[0], H = T.windows[1];
const r = this._record('windows', [makeCanvas(W, H), makeCanvas(W, H)], (c) => this._paintWindows(c[0], c[1]),
[{ repeat: true, mips: true }, { repeat: true, mips: true }], 1, 1);
this.windows = r.texes[0];
this.facade = r.texes[1];
},
() => {
this.muzzle = this._record('muzzle', [makeCanvas(T.muzzle[0], T.muzzle[1])], (c) => this._paintMuzzle(c[0]),
[{ premult: true }], T.muzzle[1] >> 1, T.muzzle[1] >> 1).texes[0];
},
() => {
this._iconsCanvas = makeCanvas(T.icons[0], T.icons[1]);
const r = this._record('icons', [this._iconsCanvas], (c) => this._paintIcons(c[0]), [{ mips: true, premult: true }], -1, -1);
this._findInk(r, ICON_CELL, ICON_CELL);
this.icons = r.texes[0];
},
];
let slice = performance.now();
for (let i = 0; i < steps.length; i++) {
steps[i]();
report((i + 1) / (steps.length + 1));


if (performance.now() - slice >= PAINT_SLICE_MS) { await yieldPaint(); slice = performance.now(); } else await yieldFrame();
}
const fontArrived = await fontWait;
if ((fontArrived || this._fontLoaded()) && !this._atlasWithFont) this._repaint(this._atlasRec, 'font');
this._installListeners();
report(1);
}


glyphUV(ch, out) {
const A = RENDER.atlas;
const c = OP_MAP[ch] !== undefined ? OP_MAP[ch] : ch;
let row = 0, col = A.rows[0].indexOf(c);
if (col < 0) { row = 1; col = A.rows[1].indexOf(c); }
if (col < 0) { out.u0 = 0; out.v0 = 0; out.u1 = 0; out.v1 = 0; out.advance = 0; return; }
const W = RENDER.textures.digitAtlas[0], H = RENDER.textures.digitAtlas[1];
const cw = A.cell[0], chh = A.cell[1], inset = A.insetPx;
out.u0 = (col * cw + inset) / W;
out.u1 = ((col + 1) * cw - inset) / W;
out.v1 = 1 - (row * chh + inset) / H;
out.v0 = 1 - ((row + 1) * chh - inset) / H;
out.advance = row === 0 ? A.advance.digit : (A.advance[c] !== undefined ? A.advance[c] : A.advance.digit);
}



iconUV(id, out) {
const cell = this._iconCol(id);
if (cell < 0) { out.u0 = 0; out.v0 = 0; out.u1 = 0; out.v1 = 0; return; }
const W = RENDER.textures.icons[0], H = RENDER.textures.icons[1];
const col = cell % ICON_COUNT, y0 = cell < ICON_COUNT ? 0 : 2 * ICON_CELL;
out.u0 = (col * ICON_CELL + ICON_INSET) / W;
out.u1 = ((col + 1) * ICON_CELL - ICON_INSET) / W;
out.v1 = 1 - (y0 + ICON_INSET) / H;
out.v0 = 1 - (y0 + ICON_CELL - ICON_INSET) / H;
}



iconDataURL(id, px) {
const col = this._iconCol(id);
if (col < 0) return '';
const size = Math.max(1, Math.round(px > 0 ? px : ICON_CELL));
const key = col + '|' + size;
const hit = this._iconCache.get(key);
if (hit !== undefined) return hit;
let url = '';
try {
const c = makeCanvas(size, size), g = ctx2d(c);
this._paintIcon(g, col < ICON_COUNT ? RENDER.icons.order[col] : ICON_ROW2[col - ICON_COUNT], size / 2, size / 2, size / ICON_DESIGN);
url = c.toDataURL('image/png');
} catch (_) { url = ''; }
this._iconCache.set(key, url);
return url;
}



setRoadAnisotropy(n) {
if (this.road && this.road.anisotropy !== n) {
this.road.anisotropy = n;
if (this._roadRec && this._isBlank(this._roadRec)) this._repaint(this._roadRec, 'aniso');
this.road.needsUpdate = true;
}
}



markAllNeedsUpdate() { for (let i = 0; i < this._all.length; i++) this._all[i].needsUpdate = true; }






restoreAll() { this._repaintAll('webgl'); }





verify() {
for (let i = 0; i < this._recs.length; i++) {
if (this._isBlank(this._recs[i])) { this._repaintAll('blank:' + this._recs[i].name); return true; }
}
if (!this._atlasWithFont && this._atlasRec && this._atlasRec.lostMask === 0) {
if (this._fontLoaded()) { this._repaint(this._atlasRec, 'font'); return true; }
this._ensureFont();
}
return false;
}

dispose() {
this._removeListeners();
for (let i = 0; i < this._all.length; i++) this._all[i].dispose();
this._all.length = 0; this._recs.length = 0; this._iconCache.clear();
this.onRepaint = null;
}






_record(name, canvases, paint, texOpts, px, py, direct) {
const rec = { name, canvases, texes: [], paint, direct: !!direct, px: 0, py: 0, expect: new Int16Array(canvases.length), lostMask: 0 };
this._paintRec(rec);
for (let i = 0; i < canvases.length; i++) rec.texes.push(this._tex(canvases[i], texOpts[i]));
if (px >= 0) this._setProbe(rec, px, py);
for (let i = 0; i < canvases.length; i++) this._listen2d(rec, i);
this._recs.push(rec);
return rec;
}










_paintRec(rec) {
const cs = rec.canvases;
let scratch = null;
if (!rec.direct) {
try {
scratch = [];
for (let i = 0; i < cs.length; i++) {
const sc = makeCanvas(cs[i].width, cs[i].height);
const sg = sc.getContext('2d');
if (!sg) { scratch = null; break; }
scratch.push(sc);
}
} catch (_) { scratch = null; }
}
if (scratch) {
rec.paint(scratch);
let ok = true;
for (let i = 0; i < cs.length; i++) {
const sg = scratch[i].getContext('2d');
if (typeof sg.isContextLost === 'function' && sg.isContextLost()) { ok = false; break; }
}
if (ok) {
try {
for (let i = 0; i < cs.length; i++) {
const img = scratch[i].getContext('2d').getImageData(0, 0, cs[i].width, cs[i].height);
const g = ctx2d(cs[i]);
resetCtx(g, cs[i]);
g.putImageData(img, 0, 0);
}
} catch (_) { ok = false; }
}
for (let i = 0; i < scratch.length; i++) scratch[i].width = 0;
if (ok) return;
}
rec.paint(cs);
}


_discRecord(name, size, stops) {
return this._record(name, [makeCanvas(size, size)], (c) => this._paintDisc(c[0], stops), [{ premult: true }], size >> 1, size >> 1).texes[0];
}



_setProbe(rec, x, y) {
rec.px = Math.max(0, Math.floor(x)); rec.py = Math.max(0, Math.floor(y));
for (let i = 0; i < rec.canvases.length; i++) {
const a = probeAlpha(rec.canvases[i], rec.px, rec.py);
if (a > 0) rec.expect[i] = a;
}
}


_findInk(rec, w, h) {
try {
const d = ctx2d(rec.canvases[0]).getImageData(0, 0, w, h).data;
for (let i = 3; i < d.length; i += 4) {
if (d[i] >= 200) { const p = (i - 3) >> 2; this._setProbe(rec, p % w, (p / w) | 0); return; }
}
} catch (_) { }
}


_isBlank(rec) {
for (let i = 0; i < rec.canvases.length; i++) {
if (rec.expect[i] > 0 && (rec.lostMask & (1 << i)) === 0 && probeAlpha(rec.canvases[i], rec.px, rec.py) === 0) return true;
}
return false;
}


_repaint(rec, why) {
if (!rec) return;
const t0 = performance.now();
try { this._paintRec(rec); } catch (err) { warnOnce('render.repaint.' + rec.name, 'texture re-draw failed (' + rec.name + '): ' + ((err && err.message) ? err.message : String(err))); }
if (rec === this._atlasRec) this._setProbe(rec, this._divProbeX, this._divProbeY);
for (let i = 0; i < rec.texes.length; i++) rec.texes[i].needsUpdate = true;
this.repaints++; this.lastRepaint = rec.name + ':' + why; this.lastRepaintMs = performance.now() - t0;
if (typeof this.onRepaint === 'function') { try { this.onRepaint(); } catch (_) { } }
}


_repaintAll(why) {
this._ensureFont();
const t0 = performance.now();
for (let i = 0; i < this._recs.length; i++) this._repaint(this._recs[i], why);
this.lastRepaint = 'all:' + why; this.lastRepaintMs = performance.now() - t0;
}


_ensureFont() {
if (this._fontLoaded() || this._fontWaiting) return;
this._fontWaiting = true;
this._waitFont().then((ok) => {
this._fontWaiting = false;
if ((ok || this._fontLoaded()) && !this._atlasWithFont && this._atlasRec && this._atlasRec.lostMask === 0 && this._recs.length) {
this._repaint(this._atlasRec, 'font');
}
}, () => { this._fontWaiting = false; });
}




_listen2d(rec, i) {
const c = rec.canvases[i], bit = 1 << i;
try {
c.addEventListener('contextlost', () => { rec.lostMask |= bit; });
c.addEventListener('contextrestored', () => {
rec.lostMask &= ~bit;
if (rec.lostMask === 0 && this._recs.length) this._repaint(rec, '2d');
});
} catch (_) { }
}



_installListeners() {
if (this._listening) return;
try {
if (typeof document !== 'undefined') {
document.addEventListener('visibilitychange', this._onResume);
document.addEventListener('resume', this._onResume);
}
if (typeof window !== 'undefined') window.addEventListener('pageshow', this._onResume);
this._listening = true;
const fset = typeof document !== 'undefined' ? document.fonts : null;
if (fset && typeof fset.addEventListener === 'function') { fset.addEventListener('loadingdone', this._onFontsDone); this._fontSet = fset; }
} catch (_) { }
}

_removeListeners() {
if (!this._listening) return;
this._listening = false;
try {
if (typeof document !== 'undefined') {
document.removeEventListener('visibilitychange', this._onResume);
document.removeEventListener('resume', this._onResume);
}
if (typeof window !== 'undefined') window.removeEventListener('pageshow', this._onResume);
if (this._fontSet) { this._fontSet.removeEventListener('loadingdone', this._onFontsDone); this._fontSet = null; }
} catch (_) { }
}

_resumeCheck() {
try {
if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
} catch (_) { }
if (this._recs.length) this.verify();
}


_iconCol(id) {
const key = RENDER.icons.ofItem[id] !== undefined ? RENDER.icons.ofItem[id] : id;
const c = RENDER.icons.order.indexOf(key);
if (c >= 0) return c;
const c2 = ICON_ROW2.indexOf(key);
return c2 >= 0 ? ICON_COUNT + c2 : -1;
}

_tex(canvas, o) {
const t = new CanvasTexture(canvas);
t.wrapS = t.wrapT = o.repeat ? RepeatWrapping : ClampToEdgeWrapping;
t.colorSpace = o.linear ? NoColorSpace : SRGBColorSpace;
t.generateMipmaps = !!o.mips;
t.minFilter = o.mips ? LinearMipmapLinearFilter : LinearFilter;
t.magFilter = LinearFilter;
t.premultiplyAlpha = !!o.premult;
t.anisotropy = o.aniso || 1;
t.needsUpdate = true;
this._all.push(t);
return t;
}



_fontLoaded() {
try {
if (typeof document === 'undefined' || !document.fonts || typeof document.fonts.forEach !== 'function') return false;
const family = RENDER.textures.font;
let ok = false;
document.fonts.forEach((f) => {
if (f && f.status === 'loaded' && String(f.family).replace(/["']/g, '').trim() === family) ok = true;
});
return ok;
} catch (_) { return false; }
}


_waitFont() {
try {
if (typeof document === 'undefined' || !document.fonts || typeof document.fonts.load !== 'function') return Promise.resolve(false);
const spec = RENDER.atlas.glyphPx + 'px "' + RENDER.textures.font + '"';
const loaded = document.fonts.load(spec).then((faces) => !!faces && faces.length > 0, () => false);
const timeout = new Promise((resolve) => setTimeout(() => resolve(false), RENDER.textures.fontWaitMs));
return Promise.race([loaded, timeout]).then((ok) => ok === true, () => false);
} catch (_) { return Promise.resolve(false); }
}




_wrapY(g, H, y0, y1, fn) {
if (y1 >= 0 && y0 <= H) fn();
if (y1 - H >= 0) { g.save(); g.translate(0, -H); fn(); g.restore(); }
if (y0 + H <= H) { g.save(); g.translate(0, H); fn(); g.restore(); }
}


_paintStripe(g, x, y, w, h, hex, worn, asphaltHex, rnd) {
g.fillStyle = rgbaCss(hex, 0.92);
g.fillRect(x, y, w, h);
const stamps = Math.round(worn * (w * h) / 30);
g.fillStyle = rgbaCss(asphaltHex, 0.9);
for (let i = 0; i < stamps; i++) {
const sw = 2 + rnd() * 5, sh = 2 + rnd() * 5;
g.fillRect(x + rnd() * (w - sw), y + rnd() * (h - sh), sw, sh);
}
}


_paintRoad(c) {
const W = c.width, H = c.height;
const g = ctx2d(c);
resetCtx(g, c);
const R = PALETTE.road;
const pxX = W / RENDER.road.textureM[0], pxY = H / RENDER.road.textureM[1];
const rnd = mulberry32(0x6F0B13);
g.fillStyle = hexCss(R.asphalt); g.fillRect(0, 0, W, H);

for (let i = 0; i < 70; i++) {
const x = rnd() * W, y = rnd() * H, r = (0.4 + rnd() * 1.8) * pxX, col = rnd() < 0.5 ? R.crack : R.patch;
this._wrapY(g, H, y - r, y + r, () => {
const grd = g.createRadialGradient(x, y, 0, x, y, r);
grd.addColorStop(0, rgbaCss(col, 0.2)); grd.addColorStop(1, rgbaCss(col, 0));
g.fillStyle = grd; g.fillRect(x - r, y - r, r * 2, r * 2);
});
}

for (let i = 0; i < 12; i++) {
const x = rnd() * W, y = rnd() * H, w = (0.6 + rnd() * 1.6) * pxX, h = (0.8 + rnd() * 2.2) * pxY, rot = (rnd() - 0.5) * 0.2;
const ext = 0.5 * Math.sqrt(w * w + h * h);
this._wrapY(g, H, y - ext, y + ext, () => {
g.save(); g.translate(x, y); g.rotate(rot);
g.fillStyle = rgbaCss(R.patch, 0.85); roundRectPath(g, -w / 2, -h / 2, w, h, 6); g.fill();
g.restore();
});
}

g.lineCap = 'round';
for (let i = 0; i < 4; i++) {
const side = i % 2 === 0 ? -1 : 1;
const xBase = W / 2 + side * (1.0 + rnd() * 1.6) * pxX, amp = (0.1 + rnd() * 0.25) * pxX, freq = 1 + rnd() * 2, ph = rnd() * 6.28;
const yA = rnd() * 0.3, yB = 0.6 + rnd() * 0.35;
const grd = g.createLinearGradient(0, 0, 0, H);
grd.addColorStop(0, rgbaCss(R.tyre, 0)); grd.addColorStop(yA + 0.15, rgbaCss(R.tyre, R.tyreOpacity));
grd.addColorStop(yB - 0.1, rgbaCss(R.tyre, R.tyreOpacity)); grd.addColorStop(1, rgbaCss(R.tyre, 0));
g.strokeStyle = grd; g.lineWidth = 0.22 * pxX;
g.beginPath();
for (let y = 0; y <= H; y += 16) {
const x = xBase + Math.sin((y / H) * 6.28 * freq + ph) * amp;
if (y === 0) g.moveTo(x, y); else g.lineTo(x, y);
}
g.stroke();
}

const dashW = 0.15 * pxX;
const periods = Math.max(1, Math.round(RENDER.road.textureM[1] / (R.dashM + R.dashGapM)));
const periodPx = H / periods, dashPx = R.dashM * pxY;
for (let k = 0; k < periods; k++) {
this._paintStripe(g, W / 2 - dashW / 2, k * periodPx + (periodPx - dashPx) * 0.5, dashW, dashPx, R.dash, R.dashWorn, R.asphalt, rnd);
}
const edgeX = 0.35 * pxX, edgeW = 0.12 * pxX;
this._paintStripe(g, edgeX, 0, edgeW, H, R.edge, 0.2, R.asphalt, rnd);
this._paintStripe(g, W - edgeX - edgeW, 0, edgeW, H, R.edge, 0.2, R.asphalt, rnd);

g.strokeStyle = hexCss(R.crack); g.lineJoin = 'round';
const pts = new Float32Array(64);
for (let i = 0; i < 16; i++) {
let x = rnd() * W, y = rnd() * H, a = rnd() * 6.28;
const n = 6 + Math.floor(rnd() * 10), lw = 1.5 + rnd() * 2.5;
pts[0] = x; pts[1] = y;
for (let s = 1; s <= n; s++) { a += (rnd() - 0.5) * 1.2; const len = 10 + rnd() * 24; x += Math.cos(a) * len; y += Math.sin(a) * len; pts[s * 2] = x; pts[s * 2 + 1] = y; }
let y0 = pts[1], y1 = pts[1];
for (let s = 1; s <= n; s++) { const py = pts[s * 2 + 1]; if (py < y0) y0 = py; else if (py > y1) y1 = py; }
g.lineWidth = lw;
this._wrapY(g, H, y0 - lw, y1 + lw, () => {
g.beginPath(); g.moveTo(pts[0], pts[1]);
for (let s = 1; s <= n; s++) g.lineTo(pts[s * 2], pts[s * 2 + 1]);
g.stroke();
});
}



g.fillStyle = rgbaCss(R.patch, 0.55);
for (let i = 0; i < 70; i++) g.fillRect(rnd() * W, rnd() * H, 1 + rnd() * 3, 1 + rnd() * 3);



this._grain(g, W, H, R.asphaltNoise, rnd);
}



_grain(g, W, H, amp, rnd) {
const t = makeCanvas(GRAIN_TILE, GRAIN_TILE), tg = ctx2d(t);
const img = tg.createImageData(GRAIN_TILE, GRAIN_TILE), d = img.data;
for (let i = 0; i < d.length; i += 4) {
const v = Math.round(255 * (0.5 + (rnd() - 0.5) * amp));
d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255;
}
tg.putImageData(img, 0, 0);
const pat = g.createPattern(t, 'repeat');
if (!pat) return;
g.save();
g.globalCompositeOperation = 'overlay';
g.fillStyle = pat;
g.fillRect(0, 0, W, H);
g.restore();
}







_paintAtlas(c) {
const g = ctx2d(c);
const A = RENDER.atlas, cw = A.cell[0], chh = A.cell[1];
resetCtx(g, c);
const fontOk = this._fontLoaded();
const family = '"' + RENDER.textures.font + '", ' + A.fallbackFont;
const maxW = cw - 2 * A.padPx - A.strokePx, maxH = chh - 2 * A.padPx - A.strokePx;
g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = A.strokePx;
g.strokeStyle = hexCss(PALETTE.glyph.outline); g.fillStyle = hexCss(PALETTE.glyph.fill);

g.font = A.glyphPx + 'px ' + family;
const m0 = g.measureText(A.rows[0][0]);
const hasBox = typeof m0.actualBoundingBoxAscent === 'number' && (m0.actualBoundingBoxAscent + m0.actualBoundingBoxDescent) > 0;
const capAsc = hasBox ? m0.actualBoundingBoxAscent : A.glyphPx * 0.72;
const capDesc = hasBox ? m0.actualBoundingBoxDescent : 0;
for (let row = 0; row < A.rows.length; row++) {
for (let col = 0; col < A.rows[row].length; col++) {
if (row === 1 && A.rows[row][col] === DIV_GLYPH) {
this._paintDivide(g, col * cw, row * chh, cw, chh, family, capAsc, capDesc);
continue;
}
if (row === 1 && (A.rows[row][col] === STAR_GLYPH || A.rows[row][col] === BOLT_GLYPH)) {
this._paintSymbol(g, A.rows[row][col] === STAR_GLYPH, col * cw, row * chh, cw, chh, maxW, maxH);
continue;
}
const symbol = row === 1 && col >= SYMBOL_FROM_COL;

const chr = symbol ? A.rows[row][col] + TEXT_PRESENTATION : A.rows[row][col];
const fam = symbol ? A.fallbackFont : family;
let px = A.glyphPx;
g.font = px + 'px ' + fam;
let m = g.measureText(chr);
const box = typeof m.actualBoundingBoxAscent === 'number';
const gw = m.width;
const gh = box ? m.actualBoundingBoxAscent + m.actualBoundingBoxDescent : px * 0.75;
const k = Math.min(1, maxW / Math.max(1, gw), maxH / Math.max(1, gh));
if (k < 1) {
px = Math.max(8, Math.floor(px * k));
g.font = px + 'px ' + fam;
m = g.measureText(chr);
}
const x0 = col * cw, y0 = row * chh;
const cx = x0 + cw / 2, cy = y0 + chh / 2;
const y = (symbol && box)
? cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2
: cy + (capAsc - capDesc) / 2 * (px / A.glyphPx);
g.save();
g.beginPath(); g.rect(x0, y0, cw, chh); g.clip();
g.strokeText(chr, cx, y);
g.fillText(chr, cx, y);
g.restore();
}
}
this._atlasWithFont = fontOk;
}




_paintDivide(g, x0, y0, cw, chh, family, capAsc, capDesc) {
const A = RENDER.atlas, D = DIV_SHAPE;
const barW = cw * D.barW, barH = chh * D.barH, r = chh * D.dot * 0.5, gap = chh * D.gap;
const half = barH * 0.5 + gap + 2 * r;
const cx = x0 + cw * 0.5;

let cy = y0 + chh * 0.5;
g.font = A.glyphPx + 'px ' + family;
const m = g.measureText(A.rows[1][0]);
if (typeof m.actualBoundingBoxAscent === 'number' && m.actualBoundingBoxAscent + m.actualBoundingBoxDescent > 0) {
const base = y0 + chh * 0.5 + (capAsc - capDesc) * 0.5;
cy = base - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) * 0.5;
}
const lim = half + A.strokePx * 0.5;
cy = Math.min(y0 + chh - lim, Math.max(y0 + lim, cy));
this._divProbeX = cx; this._divProbeY = cy;
const dy = barH * 0.5 + gap + r;
const bx = cx - barW * 0.5, by = cy - barH * 0.5, br = barH * 0.5;
g.save();
g.beginPath(); g.rect(x0, y0, cw, chh); g.clip();
g.beginPath();
g.moveTo(bx + br, by); g.lineTo(bx + barW - br, by); g.arc(bx + barW - br, cy, br, -Math.PI / 2, Math.PI / 2);
g.lineTo(bx + br, by + barH); g.arc(bx + br, cy, br, Math.PI / 2, Math.PI * 1.5); g.closePath();
g.moveTo(cx + r, cy - dy); g.arc(cx, cy - dy, r, 0, Math.PI * 2); g.closePath();
g.moveTo(cx + r, cy + dy); g.arc(cx, cy + dy, r, 0, Math.PI * 2); g.closePath();
g.lineWidth = A.strokePx; g.lineJoin = 'round';
g.strokeStyle = hexCss(PALETTE.glyph.outline); g.stroke();
g.fillStyle = hexCss(PALETTE.glyph.fill); g.fill();
g.restore();
}




_paintSymbol(g, star, x0, y0, cw, chh, maxW, maxH) {
const A = RENDER.atlas;
const cx = x0 + cw * 0.5, cy = y0 + chh * 0.5;
g.save();
g.beginPath(); g.rect(x0, y0, cw, chh); g.clip();
g.beginPath();
if (star) {

const R = STAR_FILL * Math.min(maxW / (2 * Math.sin(Math.PI * 0.4)), maxH / (1 + Math.cos(Math.PI * 0.2)));
const oy = cy + R * (1 - Math.cos(Math.PI * 0.2)) * 0.5;
for (let i = 0; i < 10; i++) {
const a = -Math.PI * 0.5 + i * Math.PI * 0.2, r = (i & 1) ? R * STAR_INNER : R;
if (i === 0) g.moveTo(cx + Math.cos(a) * r, oy + Math.sin(a) * r); else g.lineTo(cx + Math.cos(a) * r, oy + Math.sin(a) * r);
}
} else {
const bh = Math.min(maxH * BOLT_FILL_H, maxW / BOLT_ASPECT), bw = bh * BOLT_ASPECT;
const bx = cx - bw * 0.5, by = cy - bh * 0.5;
for (let i = 0; i < BOLT_PTS.length; i += 2) {
if (i === 0) g.moveTo(bx + BOLT_PTS[i] * bw, by + BOLT_PTS[i + 1] * bh); else g.lineTo(bx + BOLT_PTS[i] * bw, by + BOLT_PTS[i + 1] * bh);
}
}
g.closePath();
g.lineWidth = A.strokePx; g.lineJoin = 'round';
g.strokeStyle = hexCss(PALETTE.glyph.outline); g.stroke();
g.fillStyle = hexCss(PALETTE.glyph.fill); g.fill();
g.restore();
}

_paintDisc(c, stops) {
const size = c.width, g = ctx2d(c);
resetCtx(g, c);
const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
for (let i = 0; i < stops.length; i += 2) grd.addColorStop(stops[i], 'rgba(255,255,255,' + stops[i + 1] + ')');
g.fillStyle = grd; g.fillRect(0, 0, size, size);
return c;
}



_paintSmoke(c) {
const W = c.width, H = c.height;
const g = ctx2d(c);
resetCtx(g, c);
const img = g.createImageData(W, H), d = img.data;


const lat = [];
for (let o = 0, f = 4; o < 4; o++, f *= 2) {
const a = new Float32Array(f * f);
for (let iy = 0; iy < f; iy++) for (let ix = 0; ix < f; ix++) a[iy * f + ix] = hash3(ix, iy, o);
lat.push(a);
}
for (let y = 0; y < H; y++) {
for (let x = 0; x < W; x++) {
const u = x / W, v = y / H;
let n = 0, amp = 1, sum = 0, f = 4;
for (let o = 0; o < 4; o++) { n += latticeNoise(lat[o], u, v, f) * amp; sum += amp; amp *= 0.5; f *= 2; }
n /= sum;
const dx = u - 0.5, dy = v - 0.5;
const blob = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) * 2.1);
const a = blob * blob * (0.45 + 0.55 * n);
const i = (y * W + x) * 4, v8 = Math.round(255 * n);
d[i] = v8; d[i + 1] = v8; d[i + 2] = v8; d[i + 3] = Math.round(255 * Math.min(1, a));
}
}
g.putImageData(img, 0, 0);
}


_paintWindows(ce, cf) {
const W = ce.width, H = ce.height;
const ge = ctx2d(ce), gf = ctx2d(cf);
resetCtx(ge, ce); resetCtx(gf, cf);
const P = PALETTE.props;
const rnd = mulberry32(0x7E6B45);
ge.fillStyle = '#000000'; ge.fillRect(0, 0, W, H);
gf.fillStyle = hexCss(P.building); gf.fillRect(0, 0, W, H);
const storeys = 2, perStorey = 4, sh = H / storeys, pitch = W / perStorey;
const winW = Math.round(pitch * 0.6), winH = Math.round(sh * 0.47), winX = Math.round((pitch - winW) / 2), winY = Math.round(sh * 0.23);
for (let s = 0; s < storeys; s++) {
const top = s * sh;

gf.fillStyle = 'rgba(0,0,0,0.18)'; gf.fillRect(0, top + sh - sh * 0.11, W, sh * 0.11);
gf.fillStyle = 'rgba(255,255,255,0.06)'; gf.fillRect(0, top + sh - sh * 0.11, W, 2);
for (let k = 0; k < perStorey; k++) {
const x = k * pitch + winX, y = top + winY;
const lit = rnd() < P.windowLitFraction, broken = !lit && rnd() < 0.22;

gf.fillStyle = 'rgba(255,255,255,0.12)'; gf.fillRect(x - 2, y - 2, winW + 4, winH + 4);
gf.fillStyle = hexCss(P.window); gf.fillRect(x, y, winW, winH);
if (broken) {
gf.fillStyle = 'rgba(0,0,0,0.55)';
gf.beginPath(); gf.moveTo(x, y); gf.lineTo(x + winW * (0.4 + rnd() * 0.5), y); gf.lineTo(x + winW * (0.2 + rnd() * 0.4), y + winH * (0.5 + rnd() * 0.5)); gf.lineTo(x, y + winH); gf.closePath(); gf.fill();
} else {
gf.fillStyle = 'rgba(255,255,255,0.08)'; gf.fillRect(x + 2, y + 2, winW * 0.3, winH - 4);
}
gf.fillStyle = 'rgba(0,0,0,0.5)'; gf.fillRect(x + winW / 2 - 1, y, 2, winH);
if (lit) {
const grd = ge.createLinearGradient(0, y, 0, y + winH);
grd.addColorStop(0, hexCss(P.windowLit)); grd.addColorStop(1, rgbaCss(P.windowLit, 0.55));
ge.fillStyle = grd; ge.fillRect(x + 1, y + 1, winW - 2, winH - 2);
if (rnd() < 0.5) { ge.fillStyle = 'rgba(0,0,0,0.6)'; ge.fillRect(x + 1, y + 1, winW * (0.3 + rnd() * 0.4), winH - 2); }
gf.fillStyle = rgbaCss(P.windowLit, 0.45); gf.fillRect(x + 1, y + 1, winW - 2, winH - 2);
}
}
}

this._grain(gf, W, H, FACADE_GRAIN, rnd);
gf.fillStyle = 'rgba(0,0,0,0.12)';
for (let i = 0; i < 10; i++) { const x = rnd() * W, w = 2 + rnd() * 5, y = rnd() * H, h = 20 + rnd() * 90; gf.fillRect(x, y, w, h); }
}


_paintMuzzle(c) {
const W = c.width, H = c.height;
const g = ctx2d(c);
resetCtx(g, c);
const star = (cx, cy, points, rOut, rIn, glowR) => {
const grd = g.createRadialGradient(cx, cy, 0, cx, cy, glowR);
grd.addColorStop(0, 'rgba(255,255,255,0.9)'); grd.addColorStop(0.5, 'rgba(255,255,255,0.35)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
g.fillStyle = grd; g.fillRect(cx - glowR, cy - glowR, glowR * 2, glowR * 2);
g.fillStyle = 'rgba(255,255,255,1)'; g.beginPath();
for (let i = 0; i < points * 2; i++) {
const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2, r = (i % 2 === 0) ? rOut : rIn;
const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
}
g.closePath(); g.fill();
};
star(H / 2, H / 2, 4, 28, 7, 22);
star(W - H / 2, H / 2, 6, 18, 6, 16);
}


_paintIcons(c) {
const g = ctx2d(c);
resetCtx(g, c);
const order = RENDER.icons.order;
const s = ICON_CELL / ICON_DESIGN;
for (let i = 0; i < order.length; i++) {
g.save();
g.beginPath(); g.rect(i * ICON_CELL, 0, ICON_CELL, ICON_CELL); g.clip();
this._paintIcon(g, order[i], i * ICON_CELL + ICON_CELL / 2, ICON_CELL / 2, s);
g.restore();
}
const y2 = 2 * ICON_CELL;
for (let i = 0; i < ICON_ROW2.length; i++) {
g.save();
g.beginPath(); g.rect(i * ICON_CELL, y2, ICON_CELL, ICON_CELL); g.clip();
this._paintIcon(g, ICON_ROW2[i], i * ICON_CELL + ICON_CELL / 2, y2 + ICON_CELL / 2, s);
g.restore();
}
}












_paintIcon(g, key, cx, cy, scale) {
const outline = hexCss(PALETTE.glyph.outline);
const METAL = PALETTE.ui.bossBarShield, METAL_DK = PALETTE.troop.sniperCoat, HI = PALETTE.ui.text;
let unit = 1;
const fs = (hex) => { g.fillStyle = typeof hex === 'number' ? hexCss(hex) : hex; };
const paint = (hex) => { g.strokeStyle = outline; g.lineWidth = ICON_STROKE / unit; g.lineJoin = 'round'; g.stroke(); fs(hex); g.fill(); };
const rr = (x, y, w, h, r, hex) => { roundRectPath(g, x, y, w, h, r); paint(hex); };
const circle = (x, y, r, hex) => { g.beginPath(); g.arc(x, y, r, 0, 6.2832); paint(hex); };
const poly = (pts, hex) => { g.beginPath(); for (let i = 0; i < pts.length; i += 2) { if (i === 0) g.moveTo(pts[i], pts[i + 1]); else g.lineTo(pts[i], pts[i + 1]); } g.closePath(); paint(hex); };
const seam = (x0, y0, x1, y1) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = outline; g.lineWidth = ICON_SEAM / unit; g.stroke(); };

const frame = (dx, dy, rot, k, fn) => { g.save(); g.translate(dx, dy); g.rotate(rot); g.scale(k, k); const u = unit; unit = u * k; fn(); unit = u; g.restore(); };

const box = (dx, dy, k, hex) => frame(dx, dy, 0, k, () => {
rr(-6, -13, 12, 7, 2.5, METAL); rr(-15, -8, 30, 21, 3, hex); rr(-15, -8, 30, 6, 2, METAL_DK);
frame(0, 5.5, -0.5, 1, () => { rr(-10, -1.6, 15, 3.2, 1.2, HI); circle(8, 0, 3.6, HI); });
});
const draw = {

shotgun() {
frame(0.6, 0.75, ICON_GUN_TILT, 0.94, () => {
poly([-9, -6, -16, -3, -16, 6.5, -11.5, 7, -9, 2.5], WEAPONS.shotgun.color);
rr(-3, -1.5, 17, 3.5, 1.2, METAL_DK);
rr(-3, -7, 22, 5.5, 2, METAL);
rr(-10, -7.5, 9, 10, 2, WEAPONS.shotgun.color);
rr(4, -2.5, 10, 7, 2.5, WEAPONS.shotgun.color);
seam(7.3, -2.5, 7.3, 4.5); seam(10.7, -2.5, 10.7, 4.5);
});
},

minigun() {
frame(0, 0, ICON_GUN_TILT, 0.82, () => {
rr(-18, -7, 12, 14, 3.5, METAL);
rr(-21, -3, 4, 6, 1.5, METAL_DK);
for (let k = 0; k < 3; k++) rr(-7, -7 + k * 4.8, 25, 4.4, 2, WEAPONS.minigun.color);
rr(-6, -9.5, 4, 19, 1.5, METAL);
rr(10, -9, 4, 18, 1.5, METAL);
});
},

rocket() {
frame(1.75, -1.75, -Math.PI / 4, 0.92, () => {
poly([-12, -2.5, -20, 0, -12, 2.5], PALETTE.fx.gold);
poly([-4, -4, -11, -4, -15, -10.5, -9, -10.5], METAL_DK);
poly([-4, 4, -11, 4, -15, 10.5, -9, 10.5], METAL_DK);
rr(-13, -5, 22, 10, 3.5, WEAPONS.rocket.color);
g.beginPath(); g.moveTo(8, -5); g.quadraticCurveTo(16, -4, 19, 0); g.quadraticCurveTo(16, 4, 8, 5); g.closePath(); paint(HI);
seam(1, -5, 1, 5);
});
},


rail() {
frame(-1.85, 0.8, ICON_GUN_TILT, 0.8, () => {
poly([-17, -3, -9, -4.5, -9, 4.5, -17, 7], METAL);
poly([-7, 3, -2, 3, -4, 10.5, -9, 10.5], METAL_DK);
rr(-3, -9, 23, 5, 2, PALETTE.fx.blue);
rr(-3, 4, 23, 5, 2, PALETTE.fx.blue);
rr(-10, -6.5, 10, 13, 2.5, METAL);
rr(1, -2, 18, 4, 2, WEAPONS.railgun.color);
});
},

laser() {
frame(-0.2, -2, ICON_GUN_TILT * 0.6, 0.95, () => {
poly([-11, 1, -4, 1, -6.5, 13, -13.5, 13], METAL);
rr(-4, -6, 17, 7, 2.5, WEAPONS.laser.color);
circle(-7, -2.5, 7.5, WEAPONS.laser.color);
rr(1, -8.5, 3, 12, 1.2, HI);
rr(6.5, -8, 3, 11, 1.2, HI);
circle(15, -2.5, 3.5, HI);
});
},

armor() {
g.beginPath(); g.moveTo(0, -15); g.lineTo(13, -10); g.lineTo(12, 2); g.quadraticCurveTo(9, 11, 0, 15.5); g.quadraticCurveTo(-9, 11, -12, 2); g.lineTo(-13, -10); g.closePath(); paint(GEAR.armor.color);
g.beginPath(); g.moveTo(0, -11); g.lineTo(-9.5, -7.5); g.lineTo(-8.5, 2); g.quadraticCurveTo(-6.5, 8.5, 0, 12); g.closePath(); fs('rgba(255,255,255,0.4)'); g.fill();
},

chip() {
for (let i = -1; i <= 1; i++) { rr(-15, i * 6 - 1.75, 30, 3.5, 1, METAL); rr(i * 6 - 1.75, -15, 3.5, 30, 1, METAL); }
rr(-10.5, -10.5, 21, 21, 3, GEAR.chip.color);
rr(-5, -5, 10, 10, 1.5, PALETTE.glyph.outline);
rr(-2, -2, 4, 4, 1, HI);
},

booster() { poly([-14, 1, 0, -15, 14, 1, 5.5, 1, 5.5, 14, -5.5, 14, -5.5, 1], GEAR.booster.color); },

magnet() {
g.beginPath(); g.arc(0, -2, 13, Math.PI, 0); g.lineTo(13, 13); g.lineTo(5, 13); g.lineTo(5, -2); g.arc(0, -2, 5, 0, Math.PI, true); g.lineTo(-5, 13); g.lineTo(-13, 13); g.closePath(); paint(GEAR.magnet.color);
rr(-13, 6, 8, 7, 0.5, HI); rr(5, 6, 8, 7, 0.5, HI);
},

sniper() {
const lens = hexCss(PALETTE.troop.sniperLens);
g.beginPath(); g.arc(0, 0, 10, 0, 6.2832);
g.moveTo(0, -13.5); g.lineTo(0, -5.5); g.moveTo(0, 5.5); g.lineTo(0, 13.5); g.moveTo(-13.5, 0); g.lineTo(-5.5, 0); g.moveTo(5.5, 0); g.lineTo(13.5, 0);
g.lineCap = 'round'; g.strokeStyle = outline; g.lineWidth = (ICON_STROKE + 4 * unit) / unit; g.stroke(); g.strokeStyle = lens; g.lineWidth = 4; g.stroke();
circle(0, 0, 3, PALETTE.ui.danger);
},

medic() { circle(0, 0, 14.5, PALETTE.troop.medic); fs(PALETTE.troop.medicCross); g.fillRect(-3.75, -10.5, 7.5, 21); g.fillRect(-10.5, -3.75, 21, 7.5); },

flame() {
g.beginPath(); g.moveTo(1, -15.5); g.bezierCurveTo(11, -5, 14, 3, 10, 10); g.bezierCurveTo(7, 15, -7, 15, -10, 10); g.bezierCurveTo(-14, 3, -10, -5, -5, -8); g.bezierCurveTo(-4, -3, -1, -3, 1, -15.5); g.closePath(); paint(PALETTE.troop.flamerTank);
g.beginPath(); g.moveTo(0, -4); g.bezierCurveTo(7, 2, 7, 9, 0, 12); g.bezierCurveTo(-7, 9, -7, 2, 0, -4); fs(PALETTE.fx.spark); g.fill();
},

drone() {
frame(0, 0, Math.PI / 4, 1, () => { rr(-15, -2.75, 30, 5.5, 2.5, METAL_DK); rr(-2.75, -15, 5.5, 30, 2.5, METAL_DK); });
circle(-10.5, -10.5, 4.75, PALETTE.troop.drone); circle(10.5, -10.5, 4.75, PALETTE.troop.drone); circle(-10.5, 10.5, 4.75, PALETTE.troop.drone); circle(10.5, 10.5, 4.75, PALETTE.troop.drone);
rr(-6.5, -6.5, 13, 13, 3.5, PALETTE.troop.drone); circle(0, 0, 3, PALETTE.troop.droneLed);
},

apc() {
rr(-4, -12, 17, 3, 1, METAL);
rr(-8, -13.5, 11, 7, 2.5, PALETTE.soldier.helmet);
poly([-15, -6, 7, -6, 15, 0, 15, 6, -15, 6], PALETTE.soldier.helmet);
circle(-9, 7.5, 4.5, METAL_DK); circle(0, 7.5, 4.5, METAL_DK); circle(9, 7.5, 4.5, METAL_DK);
fs(PALETTE.troop.apcLight); g.fillRect(11.5, -1, 2.5, 3);
},


kit() { box(0, 0, 1, PALETTE.ui.primary); },
kit2() { box(-4.5, 5.5, 0.62, PALETTE.gate.item.tint); box(4.5, -5.5, 0.62, PALETTE.gate.item.tint); },
airstrike() {
frame(2, -2, Math.PI / 4, 1, () => poly([0, -16, 3, -9, 3, 1, 15, 8, 15, 11, 3, 8, 3, 12, 7, 15, 7, 16.5, 0, 15, -7, 16.5, -7, 15, -3, 12, -3, 8, -15, 11, -15, 8, -3, 1, -3, -9], METAL));
frame(-9.5, 9.5, Math.PI / 4, 1, () => rr(-2.6, -5, 5.2, 10, 2.6, WEAPONS.rocket.color));
},
flare() {
g.beginPath(); g.arc(5, -6, 10.5, 0, 6.2832); fs(rgbaCss(PALETTE.fx.flame, 0.35)); g.fill();
frame(0, 0, 0.6, 1, () => rr(-2.8, -4, 5.6, 19, 1.5, PALETTE.ui.danger));
g.beginPath(); g.moveTo(3.5, -15.5); g.bezierCurveTo(10, -8, 9.5, -3, 6, -1); g.bezierCurveTo(2.5, 1, -1, -2, 0, -6); g.closePath(); paint(PALETTE.fx.flame);
circle(4.3, -4.8, 2.3, PALETTE.fx.spark);
},
supply() {
g.beginPath(); g.moveTo(-14, -4); g.quadraticCurveTo(-14, -16, 0, -16); g.quadraticCurveTo(14, -16, 14, -4); g.quadraticCurveTo(0, -9, -14, -4); paint(PALETTE.ui.primary);
seam(-12, -4.5, -6, 2); seam(12, -4.5, 6, 2);
rr(-8, 2, 16, 13.5, 1.5, PALETTE.crate.body);
seam(-8, 8.75, 8, 8.75);
},

planks() {
frame(0, -6, -0.14, 1, () => rr(-15, -4.5, 30, 9, 1.5, PALETTE.crate.body));
frame(0, 6, 0.1, 1, () => rr(-15, -4.5, 30, 9, 1.5, PALETTE.crate.body));
circle(-9.5, -5, 1.7, METAL_DK); circle(9.5, -7.5, 1.7, METAL_DK); circle(-9.5, 5.5, 1.7, METAL_DK); circle(9.5, 6.5, 1.7, METAL_DK);
},
plate() {
rr(-14, -11, 28, 22, 2.5, METAL);
seam(-14, -2, 14, -2);
circle(-10, -7, 1.8, METAL_DK); circle(10, -7, 1.8, METAL_DK); circle(-10, 7, 1.8, METAL_DK); circle(10, 7, 1.8, METAL_DK);
},

sprint() {
poly([-14, 2, -2, -12, 10, 2, 4, 2, -2, -5, -8, 2], HI);
poly([-14, 13, -2, -1, 10, 13, 4, 13, -2, 6, -8, 13], HI);
},

coins() {
circle(0, 0, 14.5, PALETTE.ui.coin);
g.beginPath(); g.arc(0, 0, 9.5, 0, 6.2832); g.strokeStyle = rgbaCss(PALETTE.ui.primaryBorder, 0.95); g.lineWidth = 2.5; g.stroke();
fs('rgba(255,255,255,0.55)'); g.beginPath(); g.arc(-4.5, -4.5, 4, 0, 6.2832); g.fill();
},
star() { const pts = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 === 0 ? 15.5 : 7; pts.push(Math.cos(a) * r, Math.sin(a) * r + 1); } poly(pts, PALETTE.ui.primary); },
};
g.save();
g.translate(cx, cy);
g.scale(scale * ICON_FIT, scale * ICON_FIT);
unit = ICON_FIT;
g.lineCap = 'round';
const fn = draw[key];
if (fn) fn(); else circle(0, 0, 10, PALETTE.ui.textMuted);
g.restore();
}
}











export class RenderSystem {
constructor(ctx) {
this.ctx = ctx;
this.renderer = null;
this.scene = null;
this.camera = null;
this.composer = null;
this.overlayLayer = OVERLAY_LAYER;
this.overlayPass = null;
this.textures = null;
this.materials = null;
this.env = null;
this.uniforms = { uTime: { value: 0 } };
this.size = { w: 0, h: 0, dpr: 0.5, portrait: true };
this.size.dpr = 1;
this.dirty = true;


this._scalePending = false;
this._sizeDirty = false;
this.lights = { sun: null, hemi: null, bossCore: null, laser: null };
this.callStats = { main: 0, shadow: 0, post: 0, total: 0, materials: 0 };

this._matTick = 0; this._matStamp = 0; this._matCount = 0;



this._matStamps = new Int32Array(256);
this._countMat = (o) => {
if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || (o.isInstancedMesh && !(o.count > 0))) return;
const m = o.material;
if (Array.isArray(m)) { for (let i = 0; i < m.length; i++) this._stampMat(m[i]); } else this._stampMat(m);
};
this.blobShadows = null;
this._onTexRepaint = () => { this.dirty = true; };
this.renderPass = null;
this.bloomPass = null;
this.gradePass = null;
this.gpu = null;


this._halfFloatOk = false;
this._maxSamples = 0;
this._maxAniso = 1;

this._composerOn = false;
this._composerSamples = -1;

this._committedKey = '';
this._committedParams = null;
this._pendingTier = null;
this._tierToken = 0;
this._tierTimer = 0;
this._warmTarget = null;
this._passGeo = null;
this._warming = null;
this._depthProbes = new Map();
this._staleBloom = null;
this._warmChunkToken = 0;
this._warmCam = null;
this._warmVp = new Vector4(); this._warmSc = new Vector4();
this._bloomMode = null;
this._bloomStrength = RENDER.bloom.strength;
this._desat = 0;

this._shadowType = -1;


this._texelU = 0.5; this._texelU = 0; this._texelV = 0.5; this._texelV = 0;
this._lxX = 0.5; this._lxX = 0; this._lxY = 0.5; this._lxY = 0; this._lxZ = 0.5; this._lxZ = 0;
this._lyX = 0.5; this._lyX = 0; this._lyY = 0.5; this._lyY = 0; this._lyZ = 0.5; this._lyZ = 0;
this._sunAz = 0.5; this._sunAz = 0;
this._sunOffX = 0.5; this._sunOffX = 0; this._sunOffY = 0.5; this._sunOffY = 0; this._sunOffZ = 0.5; this._sunOffZ = 0;


const dc = new Color();
this._dColor = dc;
this._dPacks = DISTRICTS.map((d) => packDistrict(d, new Float64Array(DS_N), dc));
this._dCustom = new Float64Array(DS_N);
this._cur = new Float64Array(DS_N);
this._cur.set(this._dPacks[0]);
this._dFrom = new Float64Array(DS_N);
this._dTo = this._dPacks[0];
this._dTarget = DISTRICTS[0];
this._fadeOn = false;
this._fadeT0 = 0.5; this._fadeT0 = 0; this._fadeDur = 0.5; this._fadeDur = 0;
this._bloomHold = -1;
this._eyeApplied = NaN;
this._roadBgU = null;
this._districtWarmCount = 0;
const o1 = RENDER.sun.offset;
this._yz1 = lightYz(o1[0], o1[1], o1[2]);
this._baseOffX = 0.5; this._baseOffX = o1[0]; this._baseOffY = 0.5; this._baseOffY = o1[1]; this._baseOffZ = 0.5; this._baseOffZ = o1[2];

this._presetBlend = 0.5; this._presetBlend = 1;
this._presetSnap = true;
this._fovP = 0.5; this._fovP = 55; this._fovL = 0.5; this._fovL = 42;
this._camX = 0.5; this._camX = 0; this._lookX = 0.5; this._lookX = 0;
this._idleOn = false; this._idleBlend = 0.5; this._idleBlend = 0;

this._rig = 0.5; this._rig = 0; this._rigTarget = 0;
this._rigTween = 0.5; this._rigTween = RENDER.rigs.hold.tween;
this._rigDef = RENDER.rigs.hold; this._rigName = 'run';
this.warmables = [];
this.lightsVersion = 0;


this.night = null;
this._nPacks = NIGHT_DISTRICTS.map((d) => packDistrict(d, new Float64Array(DS_N), dc));
this._progReady = new Set();
this._progPrep = null;
this._ctxGen = 0;
this.lastPrep = null;
this._onLevelStart = () => { if (this._rigTarget !== 0 || this._rig !== 0) { this._rigName = 'run'; this._rigTarget = 0; this._rig = 0; } };
this._countDolly = 0.5; this._countDolly = 0;
this._frameBack = 0.5; this._frameBack = 0; this._framePitch = 0.5; this._framePitch = 0;
this._frameBackT = 0.5; this._frameBackT = 0; this._framePitchT = 0.5; this._framePitchT = 0;
this._goOn = false; this._goStart = 0.5; this._goStart = 0;
this._dollyActive = false; this._dollyStart = 0.5; this._dollyStart = 0;
this._dollyOut = 0.5; this._dollyOut = 0; this._dollyHold = 0.5; this._dollyHold = 0; this._dollyBack = 0.5; this._dollyBack = 0;
this._dollyPos = new Vector3(); this._dollyLook = new Vector3();
this._reducedMotion = false;
this._hc = false;
this._lastDist = 0.5; this._lastDist = 0;
this._envUpdate = false;

this._mainStart = -1;

this._blobActive = false;
this._blobArr = null;
this._blobMin = BLOB_CAP; this._blobMax = -1;
this._blobRange = { start: 0, count: 0 };
this._blobOwnMat = null;

this._unsubs = [];
this._onQuality = (p) => this._handleQuality(p);
this._onSettings = (p) => this._handleSettings(p);
this._inited = false;
}





async init() {
if (this._inited) return this;
const ctx = this.ctx;
const canvas = ctx.canvas;
if (!canvas) throw new Error(STRINGS.noWebGL2);



let gpu = null;
let gl = null;
const probe = probeWebGL2();
if (probe.ok) {
gpu = probe.gpu;
} else {
try { gl = canvas.getContext('webgl2', PROBE_ATTRS); } catch (_) { gl = null; }
if (!gl) throw new Error(STRINGS.noWebGL2);
gpu = readGpuString(gl);
}


const cfgQuality = ctx.config && ctx.config.quality != null ? ctx.config.quality : null;
let tier = detectTier(gpu, deviceMemoryGB(), cfgQuality);



const software = isSoftwareGpu(gpu) || probe.caveat === true;
if (software && cfgQuality == null) tier = TIER_LOW;

ctx.quality = {
tier, initialTier: tier, maxAutoTier: software && cfgQuality == null ? TIER_LOW : maxAutoTierFor(gpu, tier), auto: cfgQuality == null,
params: QUALITY_TIERS[tier], dpr: 0.5, frozenUntil: 0,
renderScale: 0.5, software, squadFill: QUALITY_TIERS.squadFill.ladder[0],
};
ctx.quality.dpr = 1;
ctx.quality.renderScale = software && cfgQuality == null ? QUALITY_TIERS.renderScale.softwareStart : 1;
this.gpu = gpu;
const params = ctx.quality.params;



const opts = {
canvas, antialias: tier === TIER_LOW && !software, alpha: false, stencil: false, depth: true,
powerPreference: 'high-performance', preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: false,
};
if (gl) opts.context = gl;
let renderer;
try { renderer = new WebGLRenderer(opts); } catch (err) {
warnOnce('render.context', 'WebGLRenderer creation failed: ' + (err && err.message ? err.message : String(err)));
throw new Error(STRINGS.noWebGL2);
}
this.renderer = renderer;
installNightChunks();
renderer.outputColorSpace = SRGBColorSpace;
renderer.toneMapping = ACESFilmicToneMapping;
renderer.toneMappingExposure = RENDER.exposure;
renderer.info.autoReset = false;

try { renderer.debug.checkShaderErrors = !!(ctx.config && ctx.config.debug); } catch (_) { }
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = RenderSystem._shadowTypeOf(params);
this._shadowType = renderer.shadowMap.type;
renderer.setClearColor(RENDER.fogColor, 1);
try { this._halfFloatOk = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'); } catch (_) { this._halfFloatOk = false; }
if (!this._halfFloatOk) warnOnce('render.halfFloat', 'No float colour buffers: composer uses 8-bit targets and bloom is off for this session');
try { this._maxSamples = renderer.capabilities.maxSamples | 0; } catch (_) { this._maxSamples = 0; }
try { this._maxAniso = Math.max(1, renderer.capabilities.getMaxAnisotropy()); } catch (_) { this._maxAniso = 1; }
this._progress(0.1);


this.scene = new Scene();
this.scene.fog = new Fog(RENDER.fogColor, WORLD.fog.near, params.fogFar);
const C = WORLD.camera;
this.camera = new PerspectiveCamera(this._fovP, 1, C.near, C.far);
this.camera.position.set(C.portrait.pos[0], C.portrait.pos[1], C.portrait.pos[2]);
this._buildLights(params);
this._buildBlobShadows();
this._readSettings();
await yieldPaint();


this.textures = new TextureFactory(ctx);
await this.textures.build((t) => this._progress(0.1 + 0.6 * t));
this.textures.onRepaint = this._onTexRepaint;
await yieldPaint();


this.materials = new MaterialLibrary(ctx);
this._progress(0.75);
this.renderPass = new CountingRenderPass(this.scene, this.camera);
this.overlayPass = new OverlayRenderPass(this.scene, this.camera);
this.gradePass = new GradeOutputPass();
this._attachBlobMaterial();
this._applyHighContrast(this._hc);
this.applyQuality(params);
this._progress(0.8);
await yieldPaint();
this.env = new Environment(ctx);
this.env.build();
this.night = new NightSystem(ctx);
this.night.build();
this._envUpdate = typeof this.env.update === 'function';
this._installCallProbe();
this._progress(0.95);
await yieldPaint();


this.resize();
this._lastDist = ctx.world ? ctx.world.distance : 0;
this._updateCamera(0, 0, 0, true);
this._applyDistrictState(true);
this._updateSun(0);

const ev = ctx.events;
if (ev) {
this._unsubs.push(ev.on('quality:change', this._onQuality));
this._unsubs.push(ev.on('settings:change', this._onSettings));
this._unsubs.push(ev.on('level:start', this._onLevelStart));
}
this._inited = true;
this.dirty = true;
this._progress(1);
return this;
}






update(dt) {
if (!this.renderer) return;
const ctx = this.ctx;
const time = ctx.time;
const world = ctx.world;
this.uniforms.uTime.value = time ? time.elapsed : this.uniforms.uTime.value + dt;



const env = this.env;
if (world && env) {
const alpha = time ? time.alpha : 0;
const d = world.distance + world.roadSpeed * alpha * WORLD.step;
const dz = d - this._lastDist;
this._lastDist = d;
if (dz > 0 && dz < SCROLL_RESET_M) env.scroll(dz);
}
if (env && this._envUpdate) env.update(dt);

const udt = time ? time.unscaledDt : dt;
const now = theatreNow(time);
this._updateCamera(dt, udt, now, false);
if (this._fadeOn) this._stepDistrictFade(now);
else if (this._bloomStrength !== this._cur[DS_BLOOM_S] && this._bloomHold !== (time ? time.frame : -2)) {


this._bloomStrength = this._cur[DS_BLOOM_S];
if (this.bloomPass) this.bloomPass.strength = this._bloomStrength;
}
if (this._eyeApplied !== this._cur[DS_EYES]) this._applyEyeGlow();
this._updateTitleLight();
this._updateSun(world ? world.squadX : 0);
}














setDistrict(district, seconds) {
let d = district;
if (typeof d === 'number' || typeof d === 'string') {
const key = d;
d = null;
for (let k = 0; k < DISTRICTS.length; k++) { if (k === key || DISTRICTS[k].id === key) { d = DISTRICTS[k]; break; } }
}
if (!d || !d.sun || !d.fog || !d.hemi || !d.grade || !d.bloom || !d.road || !d.zombie) {
warnOnce('render.district', 'setDistrict: not a district object');
return;
}
const i = DISTRICTS.indexOf(d), ni = i < 0 ? NIGHT_DISTRICTS.indexOf(d) : -1;
let to = i >= 0 ? this._dPacks[i] : (ni >= 0 ? this._nPacks[ni] : null);
if (!to) {
try { to = packDistrict(d, this._dCustom, this._dColor); } catch (err) {
warnOnce('render.districtPack', 'setDistrict: district values incomplete: ' + (err && err.message));
return;
}
}
const s = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
this._dTarget = d;
this._dTo = to;
if (s > 0) {
this._dFrom.set(this._cur);
this._fadeT0 = theatreNow(this.ctx.time);
this._fadeDur = s * 1000;
this._fadeOn = true;
} else {
this._fadeOn = false;
this._cur.set(to);
this._applyDistrictState(true);
}

const env = this.env;
if (env && typeof env.setDistrict === 'function') {
try { env.setDistrict(d, s); } catch (err) { warnOnce('render.envDistrict', 'env.setDistrict failed: ' + (err && err.message ? err.message : String(err))); }
} else if (env && typeof env.setFog === 'function') {

const q = this.ctx.quality;
const far = (q && q.params ? q.params.fogFar : WORLD.fog.far) * finiteOr(d.fog.farScale, 1);
try { env.setFog(d.fog.near, far, s); } catch (_) { }
}
this.dirty = true;
}


get district() { return this._dTarget; }


get titleBlend() { return ease.inOutCubic(this._idleBlend); }


get bloomBase() { return this._cur[DS_BLOOM_S]; }



_stepDistrictFade(now) {
const cur = this._cur, from = this._dFrom, to = this._dTo;
const t = this._fadeDur > 0 ? (now - this._fadeT0) / this._fadeDur : 1;
if (t >= 1) {
this._fadeOn = false;
cur.set(to);
} else {
const k = ease.inOutCubic(t > 0 ? t : 0);
for (let i = 0; i < DS_N; i++) cur[i] = from[i] + (to[i] - from[i]) * k;
const o = DS_SUN_OFF;
const ax = from[o], ay = from[o + 1], az = from[o + 2], bx = to[o], by = to[o + 1], bz = to[o + 2];
const la = Math.hypot(ax, ay, az) || 1, lb = Math.hypot(bx, by, bz) || 1;
const dx = ax / la + (bx / lb - ax / la) * k, dy = ay / la + (by / lb - ay / la) * k, dz = az / la + (bz / lb - az / la) * k;
const s = (la + (lb - la) * k) / (Math.hypot(dx, dy, dz) || 1);
cur[o] = dx * s; cur[o + 1] = dy * s; cur[o + 2] = dz * s;
}
this._applyDistrictState(false);
}



_applyDistrictState(snap) {
const c = this._cur;
const L = this.lights;
this.lightsVersion++;
if (L.sun) {
L.sun.color.setRGB(c[DS_SUN_COL], c[DS_SUN_COL + 1], c[DS_SUN_COL + 2]);
if (L.sun.intensity !== c[DS_SUN_I]) L.sun.intensity = c[DS_SUN_I];
}
this._baseOffX = c[DS_SUN_OFF]; this._baseOffY = c[DS_SUN_OFF + 1]; this._baseOffZ = c[DS_SUN_OFF + 2];
this._updateShadowBox();
this._setSunAzimuth(this._sunAz);
if (L.hemi) {
L.hemi.color.setRGB(c[DS_HEMI_SKY], c[DS_HEMI_SKY + 1], c[DS_HEMI_SKY + 2]);
L.hemi.groundColor.setRGB(c[DS_HEMI_GND], c[DS_HEMI_GND + 1], c[DS_HEMI_GND + 2]);
}
this._updateTitleLight();
const fog = this.scene ? this.scene.fog : null;
const r = this.renderer;
if (fog) {
fog.color.setRGB(c[DS_FOG], c[DS_FOG + 1], c[DS_FOG + 2]);
if (r) r.setClearColor(fog.color, 1);
}
const ex = c[DS_EXPOSURE] + this._nightExposure();
if (r && r.toneMappingExposure !== ex) r.toneMappingExposure = ex;
const frame = this.ctx.time ? this.ctx.time.frame : -2;
if (snap || this._bloomHold !== frame) {
this._bloomStrength = c[DS_BLOOM_S];
if (this.bloomPass) this.bloomPass.strength = c[DS_BLOOM_S];
if (snap) this._bloomHold = -1;
}
if (this.bloomPass && this.bloomPass.radius !== c[DS_BLOOM_R]) this.bloomPass.radius = c[DS_BLOOM_R];
const gp = this.gradePass;
if (gp) {
const u = gp.uniforms;
u.uShadowTint.value.setRGB(c[DS_SH_TINT], c[DS_SH_TINT + 1], c[DS_SH_TINT + 2]);
setScalar(u.uShadowMix, c[DS_SH_MIX]); setScalar(u.uShadowLuma, c[DS_SH_LUMA]);
u.uHighTint.value.setRGB(c[DS_HI_TINT], c[DS_HI_TINT + 1], c[DS_HI_TINT + 2]);
setScalar(u.uHighMix, c[DS_HI_MIX]); setScalar(u.uHighLuma, c[DS_HI_LUMA]);
setScalar(u.uSat, c[DS_SAT]); setScalar(u.uVignette, c[DS_VIG]); setScalar(u.uVigA, c[DS_VIG_A]); setScalar(u.uVigB, c[DS_VIG_B]);
}
const rb = this._roadBgUniform();
if (rb) rb.value.setRGB(c[DS_ROAD], c[DS_ROAD + 1], c[DS_ROAD + 2]);
this._applyEyeGlow();
if (snap) this._updateSun(this.ctx.world ? this.ctx.world.squadX : 0);
this.dirty = true;
}


_roadBgUniform() {
if (this._roadBgU) return this._roadBgU;
const m = this.materials;
if (!m || typeof m.gatePanel !== 'function') return null;
try {
const mat = m.gatePanel();
const u = mat && mat.uniforms ? mat.uniforms.uRoadBg : null;
if (u && u.value && u.value.isColor) this._roadBgU = u;
} catch (_) { }
return this._roadBgU;
}


_applyEyeGlow() {
const v = this._cur[DS_EYES];
if (v === this._eyeApplied) return;
const m = this.ctx.models;
if (!m || typeof m.setEyeGlow !== 'function') return;
this._eyeApplied = v;
try { m.setEyeGlow(v); } catch (err) { warnOnce('render.eyeGlow', 'models.setEyeGlow failed: ' + (err && err.message)); }
}



_updateShadowBox() {
const sun = this.lights.sun;
if (!sun) return;
const yz = lightYz(this._baseOffX, this._baseOffY, this._baseOffZ);
const b = RENDER.sun.frustum.b * Math.max(1, yz / this._yz1);
const sc = sun.shadow.camera;
if (sc.bottom !== b) { sc.bottom = b; sc.updateProjectionMatrix(); }
this._updateTexelSize();
}





_updateTitleLight() {
const hemi = this.lights.hemi;
if (!hemi) return;
const c = this._cur;
const it = ease.inOutCubic(this._idleBlend);
const hi = lerp(c[DS_HEMI_I], c[DS_HEMI_TITLE], it);
if (hi !== hemi.intensity) { hemi.intensity = hi; this.lightsVersion++; }
const az = c[DS_SUN_TAZ] * DEG * it;
if (az !== this._sunAz) { this._setSunAzimuth(az); this.lightsVersion++; }
}




_setSunAzimuth(az) {
this._sunAz = az;
const c = Math.cos(az), s = Math.sin(az);
const bx = this._baseOffX, bz = this._baseOffZ;
const ox = bx * c + bz * s, oy = this._baseOffY, oz = -bx * s + bz * c;
this._sunOffX = ox; this._sunOffY = oy; this._sunOffZ = oz;
const ol = Math.hypot(ox, oy, oz) || 1;
const zx = ox / ol, zy = oy / ol, zz = oz / ol;
let xx = zz, xy = 0, xz = -zx;
const xl = Math.hypot(xx, xy, xz) || 1;
xx /= xl; xy /= xl; xz /= xl;
this._lxX = xx; this._lxY = xy; this._lxZ = xz;
this._lyX = zy * xz - zz * xy; this._lyY = zz * xx - zx * xz; this._lyZ = zx * xy - zy * xx;
}



draw() {
const r = this.renderer;
if (!r) return;


if (this._scalePending) {
this._scalePending = false;
if (this.size.w > 0 && this.size.h > 0) this._applySize(this.size.w, this.size.h, false);
}
this._sizeDirty = false;
if (this.night && this.night.on) this.night.update(this.ctx.time.unscaledDt);
this._flushBlobs();
const info = r.info.render;
const c0 = info.calls;
this._mainStart = -1;
let afterMain;
let overlay = 0;
if (this.composer && this._composerOn) {
this.renderPass.callsAfter = c0;
if (this.overlayPass) this.overlayPass.calls = 0;
this.composer.render(this.ctx.time ? this.ctx.time.unscaledDt : 0);
afterMain = this.renderPass.callsAfter;
overlay = this.overlayPass ? this.overlayPass.calls : 0;
} else {

const cam = this.camera;
cam.layers.enable(OVERLAY_LAYER);
r.render(this.scene, cam);
cam.layers.disable(OVERLAY_LAYER);
afterMain = info.calls;
}
if (this._staleBloom && (!this.composer || this._composerOn)) { this._staleBloom.dispose(); this._staleBloom = null; }
const total = info.calls;
const shadow = this._mainStart >= 0 ? this._mainStart - c0 : 0;
const s = this.callStats;
s.shadow = shadow;
s.main = afterMain - c0 - shadow + overlay;
s.post = total - afterMain - overlay;
s.total = total - c0;
if (++this._matTick >= MAT_SAMPLE_FRAMES) {
this._matTick = 0;
this._matStamp++;
this._matCount = 0;
this.scene.traverseVisible(this._countMat);
s.materials = this._matCount;
}
this.dirty = false;
}


_stampMat(m) {
if (!m) return;
const id = m.id | 0;
let st = this._matStamps;
if (id >= st.length) {
let n = st.length;
while (n <= id) n *= 2;
const grown = new Int32Array(n);
grown.set(st);
this._matStamps = st = grown;
}
if (st[id] === this._matStamp) return;
st[id] = this._matStamp;
this._matCount++;
}








resize() {
if (!this.renderer) return;
const ctx = this.ctx;
let w = 0, h = 0;
const app = ctx.app;
if (app) { w = app.clientWidth | 0; h = app.clientHeight | 0; }
if (!(w > 0) || !(h > 0)) {
try { if (typeof window !== 'undefined') { w = window.innerWidth | 0; h = window.innerHeight | 0; } } catch (_) { w = 0; h = 0; }
}
if (!(w > 0) || !(h > 0)) { w = JUICE.ui.refBox[0]; h = JUICE.ui.refBox[1]; }


this._applySize(w, h, false);
const ui = ctx.ui;
if (ui && typeof ui.refit === 'function') {
try { ui.refit(); } catch (_) { }
}
if (this._sizeDirty) this.dirty = true;
}






setRenderScale(s) {
const q = this.ctx.quality;
if (q && s > 0) q.renderScale = s;
this._scalePending = true;
this.dirty = true;
}





_applySize(w, h, force) {
const r = this.renderer;
const q = this.ctx.quality;
const params = q && q.params ? q.params : QUALITY_TIERS.med;
const cap = Math.sqrt(QUALITY_TIERS.pixelCap / Math.max(1, w * h));
const base = Math.max(1, Math.min(devicePixelRatio(), params.dpr, cap));
const rs = q && q.renderScale > 0 && q.renderScale < 1 ? q.renderScale : 1;
let dpr = base;
if (rs < 1) {
const floor = RS_MIN_BACKING_PX / (h * base);
dpr = base * Math.max(rs, Math.min(1, floor));
}
const size = this.size;
const changed = force || dpr !== size.dpr || w !== size.w || h !== size.h;
if (changed) {
r.setPixelRatio(dpr);
r.setSize(w, h, false);
this._sizeDirty = true;
}
if (this.composer) {
this.composer.setPixelRatio(dpr);
this.composer.setSize(w, h);
}
size.w = w; size.h = h; size.dpr = dpr;
const aspect = w / h;
size.portrait = aspect < WORLD.camera.portraitBelow;
if (q) q.dpr = dpr;
const C = WORLD.camera;
this._fovP = verticalFov(C.hFovDeg.portrait, aspect, C.fovClamp.portrait);
this._fovL = verticalFov(C.hFovDeg.landscape, aspect, C.fovClamp.landscape);
if (this._presetSnap) { this._presetBlend = size.portrait ? 0 : 1; this._presetSnap = false; }
const cam = this.camera;
if (cam) {
cam.aspect = aspect;
cam.fov = lerp(this._fovP, this._fovL, ease.inOutCubic(this._presetBlend));
cam.updateProjectionMatrix();
}
if (this.gradePass) this.gradePass.uniforms.uAspect.value = aspect;
}















applyQuality(params) {
const r = this.renderer;
if (!r) return;
const q = this.ctx.quality;
const p = params || (q ? q.params : QUALITY_TIERS.med);


if (!this._inited) this._applyTierState(p);
else this._requestTier(p);




const fog = this.scene.fog;
if (!(this.env && typeof this.env.applyQuality === 'function')) fog.far = p.fogFar * finiteOr(this._dTarget.fog.farScale, 1);


if (this.textures) this.textures.setRoadAnisotropy(Math.max(1, Math.min(p.anisotropy, this._maxAniso)));


if (this.size.w > 0 && this.size.h > 0) this._applySize(this.size.w, this.size.h, false);


const m = this.materials;
if (m && typeof m.applyQuality === 'function') {
try { m.applyQuality(p); } catch (err) { warnOnce('render.matQuality', 'materials.applyQuality failed: ' + (err && err.message)); }
}
const env = this.env;
if (env && typeof env.applyQuality === 'function') {
try { env.applyQuality(p); } catch (err) { warnOnce('render.envQuality', 'env.applyQuality failed: ' + (err && err.message)); }
}
this.dirty = true;
}


static _shadowTypeOf(p) { return p.shadowType === 'pcfsoft' ? PCFSoftShadowMap : PCFShadowMap; }


static _programKey(p) {
return (p.shadows ? 's' + RenderSystem._shadowTypeOf(p) : 'n') + (p.bloom === 'off' ? '|c0' : '|c1');
}




_applyTierState(p) {
const r = this.renderer;
const sun = this.lights.sun;
sun.castShadow = !!p.shadows;
if (p.shadows) {
const type = RenderSystem._shadowTypeOf(p);
if (r.shadowMap.type !== type) {
r.shadowMap.type = type;
r.shadowMap.needsUpdate = true;
const m = this.materials;
if (m && typeof m.markAllNeedsUpdate === 'function') {
try { m.markAllNeedsUpdate(); } catch (err) { warnOnce('render.markAll', 'materials.markAllNeedsUpdate failed: ' + (err && err.message)); }
}
}
this._shadowType = type;

sun.shadow.radius = type === PCFShadowMap ? RENDER.sun.shadowRadiusPcf * Math.max(1, p.shadowMap / QUALITY_TIERS.med.shadowMap) : 1;
const n = p.shadowMap;
if (n > 0 && sun.shadow.mapSize.x !== n) {
sun.shadow.mapSize.set(n, n);
if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
}
}
this._updateTexelSize();
this._setBlobActive(!p.shadows);
this._configureComposer(p, true);
if (this.size.w > 0 && this.size.h > 0) this._applySize(this.size.w, this.size.h, false);
this._committedKey = RenderSystem._programKey(p);
this._committedParams = p;
if (this.night && this.night.on) r.toneMappingExposure = this._cur[DS_EXPOSURE] + this._nightExposure();
this.dirty = true;
}



_requestTier(p) {
const key = RenderSystem._programKey(p);

const N = this.night, nv = N && N.on ? this.variantForLevel(true) : 0;
if (key === this._committedKey && (!N || nv === N.variant || this._progReady.has(key + '|' + nv))) {
this._cancelPendingTier();
this._applyTierState(p);
if (N && nv !== N.variant) N.setVariant(nv);
return;
}
const pend = this._pendingTier;
if (pend && pend.key === key && pend.variant === nv) { pend.params = p; return; }
this._cancelPendingTier();
const token = ++this._tierToken;
this._pendingTier = { key, params: p, token, variant: nv };
let prep;
try { prep = this._prepareTier(p, nv); } catch (err) {
warnOnce('render.tierPrep', 'tier pre-compile failed: ' + (err && err.message ? err.message : String(err)));
prep = null;
}
const commit = () => { if (this._pendingTier && this._pendingTier.token === token) this._commitPendingTier(); };
const gen = this._ctxGen;
if (prep && typeof prep.then === 'function') {
prep.then(() => {
commit();

if (this._committedKey === key && gen === this._ctxGen) this._progReady.add(key + '|' + nv).add(key + '|0');
}, (err) => {
warnOnce('render.tierPrep', 'tier pre-compile failed: ' + (err && err.message ? err.message : String(err)));
commit();
});
} else {
commit();
}
if (this._pendingTier && this._pendingTier.token === token && typeof setTimeout === 'function') {
this._tierTimer = setTimeout(commit, TIER_COMMIT_FALLBACK_MS);
}
}

_cancelPendingTier() {
if (this._tierTimer) { try { clearTimeout(this._tierTimer); } catch (_) { } this._tierTimer = 0; }
this._pendingTier = null;
this._tierToken++;
}

_commitPendingTier() {
const pend = this._pendingTier;
if (!pend || !this.renderer) return;
this._cancelPendingTier();
this._applyTierState(pend.params);

if (this.night && this.night.on && pend.variant !== this.night.variant) this.night.setVariant(pend.variant);



try { if (!this._emptyScene) this._emptyScene = new Scene(); this.renderer.compile(this._emptyScene, this.camera, this.scene); } catch (_) { }



this._warmHiddenChunked();
}





_warmHiddenChunked() {
if (!this.renderer || !this.scene) return;
const shown = new Set();
this.scene.traverseVisible((o) => { shown.add(o); });
const list = [];
this.scene.traverse((o) => {
if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.material) return;
if (!shown.has(o) || (o.isInstancedMesh && !(o.count > 0))) list.push(o);
});
if (list.length > 0) this._warmDrawChunked(list, 0, null);
}











_warmDrawChunked(list, budgetMs, onProgress, own, variant, full) {
const token = own ? 0 : ++this._warmChunkToken;
const N = this.night, nv = N && variant >= 0 ? variant : -1;
let idx = 0;
return new Promise((resolve) => {
const step = () => {
if ((token !== 0 && token !== this._warmChunkToken) || !this.renderer || (own && own.dead)) { resolve(); return; }
const r = this.renderer;
if (!this._warmCam) this._warmCam = new PerspectiveCamera();
const cam = this._warmCam;
cam.copy(this.camera, false);
cam.layers.set(WARM_LAYER);
const t0 = performance.now();
do {
const saved = [];
const end = full ? list.length : Math.min(list.length, idx + WARM_CHUNK);
for (; idx < end; idx++) {


const it = list[idx];
const pair = !!(it && !it.isObject3D && it.mesh && it.geometry && it.geometry.isBufferGeometry);
const o = pair ? it.mesh : it;
if (!o || !o.isObject3D) continue;
saved.push(o, o.visible, o.frustumCulled, o.isInstancedMesh ? o.count : -1, o.layers.mask, pair ? o.geometry : null);
if (pair) o.geometry = it.geometry;
o.visible = true; o.frustumCulled = false; o.layers.enable(WARM_LAYER);
if (o.isInstancedMesh && !(o.count > 0)) o.count = 1;
for (let p = o.parent; p; p = p.parent) { if (!p.visible) { saved.push(p, false, p.frustumCulled, -1, p.layers.mask, null); p.visible = true; } }
}
const prevRT = r.getRenderTarget();
const toCanvas = !(this.composer && this._composerOn);
const vp = this._warmVp, sc = this._warmSc;
const scTest = r.getScissorTest();
r.getViewport(vp); r.getScissor(sc);
try {
r.setRenderTarget(toCanvas ? null : (full ? this.composer.readBuffer : this._getWarmTarget()));
if (toCanvas && !full) { r.setViewport(0, 0, 1, 1); r.setScissor(0, 0, 1, 1); r.setScissorTest(true); }
if (nv >= 0 && nv !== N.variant) { const shown = N.variant; N.setVariant(nv); try { r.render(this.scene, cam); } finally { N.setVariant(shown); } }
else r.render(this.scene, cam);
} catch (err) {
warnOnce('render.warmChunk', 'warm-up draw failed: ' + (err && err.message ? err.message : String(err)));
} finally {
if (toCanvas) { r.setScissorTest(scTest); r.setScissor(sc); r.setViewport(vp); }
r.setRenderTarget(prevRT);
for (let i = saved.length - 6; i >= 0; i -= 6) {
const o = saved[i];
o.visible = saved[i + 1]; o.frustumCulled = saved[i + 2];
if (saved[i + 3] >= 0) o.count = saved[i + 3];
o.layers.mask = saved[i + 4];
if (saved[i + 5]) o.geometry = saved[i + 5];
}
}
} while (idx < list.length && budgetMs > 0 && performance.now() - t0 < budgetMs);
if (full) { if (N) N.endWarm(); try { this.draw(); } catch (_) { } }
this.dirty = true;
if (typeof onProgress === 'function') { try { onProgress(list.length > 0 ? idx / list.length : 1); } catch (_) { } }
if (idx < list.length) nextFrame(step); else resolve();
};
nextFrame(step);
});
}





_prepareTier(p, nv) {
const toComposer = p.bloom !== 'off';
if (toComposer) this._configureComposer(p, false);

return this._compileChunked(p, toComposer, null, null, null, nv).then(() => nv > 0 && this._compileChunked(p, toComposer, null, null, null, 0));
}












_compileChunked(p, toComposer, limits, onProgress, root, variant, run) {
const L = limits || TIER_COMPILE;
const nv = this.night && variant >= 0 ? variant : -1;
const report = (f) => { if (typeof onProgress === 'function') { try { onProgress(f); } catch (_) { } } };
const r = this.renderer;
const items = [];
const gather = (o) => {
if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.material) return;
items.push(o, null, 0);



if (p.shadows && (o.castShadow || o.customDepthMaterial !== undefined) && (o.isMesh || o.isPoints || o.isLine)) {
const m = Array.isArray(o.material) ? o.material[0] : o.material;
let dm = null;
if (o.customDepthMaterial !== undefined) {

dm = o.customDepthMaterial;
if (dm && m) {
dm.side = m.shadowSide !== null && m.shadowSide !== undefined ? m.shadowSide : SHADOW_SIDE[m.side];
dm.alphaMap = m.alphaMap || null; dm.alphaTest = m.alphaTest || 0; dm.map = m.map || null;
dm.wireframe = !!m.wireframe; dm.displacementMap = m.displacementMap || null;
}
} else {
dm = this._depthProbe(m);
}
if (dm) items.push(o, dm, 1);
}
};
(root || this.scene).traverse(gather);
if (toComposer && this.composer && !root) {
const ps = this._passScenes();
for (let i = 0; i < ps.off.children.length; i++) items.push(ps.off.children[i], null, 2);
for (let i = 0; i < ps.screen.children.length; i++) items.push(ps.screen.children[i], null, 3);
}
const khr = !!r.extensions.get('KHR_parallel_shader_compile');
const known = new Set(r.info.programs);
const fresh = [];
const tmp = new Scene();
let idx = 0;
const self = this;
const stop = () => !self.renderer || (run && run.dead);
const step = (resolve) => {
if (stop()) { resolve(); return; }
const t0 = performance.now();
let made = 0;
const sun = self.lights.sun;
const prevCast = sun.castShadow, prevType = r.shadowMap.type, prevRT = r.getRenderTarget();
try {
sun.castShadow = !!p.shadows;
if (p.shadows) r.shadowMap.type = RenderSystem._shadowTypeOf(p);
while (idx < items.length && made < L.newPerFrame && performance.now() - t0 < L.budgetMs) {
const o = items[idx], over = items[idx + 1], kind = items[idx + 2];
idx += 3;
r.setRenderTarget(kind === 3 || (kind === 0 && !toComposer) ? null : self._getWarmTarget());
const px = compileStandIn(o, over, tmp);
tmp.children.length = 0; tmp.children.push(px);


const fog = self.scene.fog;
if (kind === 1) self.scene.fog = null;
const vm = nv >= 0 && kind === 0 ? o.material : null, shown = vm ? self.night.variant : 0;
if (vm) varyMaterials(vm, nv);
try { r.compile(tmp, self.camera, kind >= 2 ? tmp : self.scene); } catch (err) {
warnOnce('render.tierCompile', 'tier pre-compile item failed: ' + (err && err.message ? err.message : String(err)));
} finally { self.scene.fog = fog; if (vm) varyMaterials(vm, shown); }
const progs = r.info.programs;
for (let i = progs.length - 1; i >= 0 && !known.has(progs[i]); i--) {
known.add(progs[i]); fresh.push(progs[i]); made++;
if (!khr) { try { progs[i].getUniforms(); } catch (_) { } }
}
}
} finally {
tmp.children.length = 0;
COMPILE_STAND.material = null; COMPILE_STAND.geometry = null; COMPILE_STAND.parent = null;
sun.castShadow = prevCast;
r.shadowMap.type = prevType;
r.setRenderTarget(prevRT);
}
report(items.length > 0 ? COMPILE_ISSUE_SHARE * idx / items.length : COMPILE_ISSUE_SHARE);
if (idx < items.length) { nextFrame(() => step(resolve)); return; }



let touched = 0;
const poll = () => {
if (stop()) { resolve(); return; }
let n = 0;
const tp = performance.now();



while (touched < fresh.length && n < L.touchPerTick && (n === 0 || performance.now() - tp < L.budgetMs)) {
const prog = fresh[touched];
let ready = true;
try { ready = prog.isReady(); } catch (_) { ready = true; }
if (!ready) break;
try { prog.getUniforms(); prog.getAttributes(); } catch (_) { }
touched++; n++;
}
report(COMPILE_ISSUE_SHARE + (1 - COMPILE_ISSUE_SHARE) * (fresh.length > 0 ? touched / fresh.length : 1));
if (touched >= fresh.length) resolve(); else setTimeout(poll, L.pollMs);
};
poll();
};
return new Promise((resolve) => step(resolve));
}




_depthProbe(m) {
if (!m) return null;
const side = m.shadowSide !== null && m.shadowSide !== undefined ? m.shadowSide : SHADOW_SIDE[m.side];
const key = side + '|' + (m.map ? 1 : 0) + (m.alphaMap ? 1 : 0) + (m.alphaTest > 0 ? 1 : 0) + (m.wireframe ? 1 : 0)
+ (m.displacementMap ? 1 : 0);
let d = this._depthProbes.get(key);
if (!d) {
d = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
d.side = side;
d.map = m.map || null; d.alphaMap = m.alphaMap || null; d.alphaTest = m.alphaTest || 0;
d.wireframe = !!m.wireframe; d.displacementMap = m.displacementMap || null;
this._depthProbes.set(key, d);
}
return d;
}


_getWarmTarget() {
if (!this._warmTarget) {
this._warmTarget = new WebGLRenderTarget(1, 1, { type: this._halfFloatOk ? HalfFloatType : UnsignedByteType, depthBuffer: true, stencilBuffer: false });
this._warmTarget.texture.name = 'GateRush.warm';
}
return this._warmTarget;
}



_passScenes() {
const off = new Scene(), screen = new Scene();
if (!this._passGeo) this._passGeo = new PlaneGeometry(2, 2);
const add = (sc, mat) => { if (mat) { const q = new Mesh(this._passGeo, mat); q.frustumCulled = false; sc.add(q); } };
const b = this.bloomPass;
if (b) {
add(off, b.materialHighPassFilter);
for (let i = 0; i < b.separableBlurMaterials.length; i++) add(off, b.separableBlurMaterials[i]);
add(off, b.compositeMaterial);
add(off, b.blendMaterial);
}
if (this.composer && this.composer.copyPass) add(off, this.composer.copyPass.material);
if (this.gradePass) {
this.gradePass.prime(this.renderer);
add(screen, this.gradePass.material);
}
return { off, screen };
}




_configureComposer(p, activate) {
if (p.bloom === 'off') {
if (activate) this._disposeComposer();
return;
}
const r = this.renderer;
const samples = this._samplesFor(p);
let relink = false;
if (!this.composer || this._composerSamples !== samples) {
this._disposeComposer(true);
const w = Math.max(1, Math.round(Math.max(1, this.size.w) * this.size.dpr));
const h = Math.max(1, Math.round(Math.max(1, this.size.h) * this.size.dpr));
const rt = new WebGLRenderTarget(w, h, {
type: this._halfFloatOk ? HalfFloatType : UnsignedByteType,
samples, depthBuffer: true, stencilBuffer: false,
});
rt.texture.name = 'GateRush.composer';
this.composer = new EffectComposer(r, rt);
this._composerSamples = samples;
relink = true;
}
const bloom = this._halfFloatOk ? p.bloom : 'off';
const mips = Number.isFinite(p.bloomMips) ? p.bloomMips : BLOOM_MIPS_DEFAULT;
const mode = bloom === 'off' ? 'off' : bloom + ':' + mips;
if (this._bloomMode !== mode) {


if (this.bloomPass) {
if (this._staleBloom) this._staleBloom.dispose();
this._staleBloom = this.bloomPass;
this.bloomPass = null;
}
if (bloom !== 'off') {
const scale = bloom === 'half' ? 1 : 0.5;
const B = RENDER.bloom;
const rw = Math.max(2, Math.round(Math.max(1, this.size.w) * this.size.dpr * scale));
const rh = Math.max(2, Math.round(Math.max(1, this.size.h) * this.size.dpr * scale));
this.bloomPass = new TierBloomPass(new Vector2(rw, rh), this._bloomStrength, this._cur[DS_BLOOM_R], B.threshold, scale, mips);
}
this._bloomMode = mode;
relink = true;
}
if (relink) {
const c = this.composer;
c.passes.length = 0;
c.addPass(this.renderPass);
if (this.bloomPass) c.addPass(this.bloomPass);
if (this.overlayPass) c.addPass(this.overlayPass);
c.addPass(this.gradePass);
this.gradePass.uniforms.uDesat.value = this._desat;
}
if (activate) this._composerOn = true;
}

_samplesFor(p) {
const want = isIOS ? p.msaaIOS : p.msaa;
return Math.max(0, Math.min(want | 0, this._maxSamples));
}



_disposeComposer(keepPrograms) {
if (this.bloomPass) {
if (keepPrograms) {
if (this._staleBloom) this._staleBloom.dispose();
this._staleBloom = this.bloomPass;
} else {
this.bloomPass.dispose();
}
this.bloomPass = null;
}
this._bloomMode = null;
if (this.composer) {
const c = this.composer;
c.passes.length = 0;

c.renderTarget1.dispose();
c.renderTarget2.dispose();
if (c.copyPass && c.copyPass.material) c.copyPass.material.dispose();
this.composer = null;
}
this._composerSamples = -1;
this._composerOn = false;
}






_dropLostContextObjects() {
this.bloomPass = null;
this._staleBloom = null;
this._bloomMode = null;
if (this.composer) this.composer.passes.length = 0;
this.composer = null;
this._composerSamples = -1;
this._composerOn = false;
this._warmTarget = null;
const sun = this.lights.sun;
if (sun && sun.shadow) sun.shadow.map = null;
}




addWarmable(obj, run) {
if (!obj || !obj.isObject3D || !this.renderer) return Promise.resolve();
if (this.warmables.indexOf(obj) < 0) this.warmables.push(obj);
const q = this.ctx.quality;
const list = [];
obj.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) list.push(o); });
return this._compileChunked(this._committedParams || (q && q.params) || QUALITY_TIERS.med, !!(this.composer && this._composerOn), TIER_COMPILE, null, obj, -1, run)
.then(() => this._warmDrawChunked(list, WARMUP_DRAW_MS, null, run || true))
.catch((err) => { warnOnce('render.warmable', 'warmable warm-up failed: ' + (err && err.message ? err.message : String(err))); });
}

removeWarmable(obj) {
const i = this.warmables.indexOf(obj);
if (i >= 0) this.warmables.splice(i, 1);
}




_progKey(v) { return (this._committedKey || '?') + '|' + (v === undefined || v === null ? (this.night ? this.night.variant : 0) : v); }


programsReady(v) { return this._progReady.has(this._progKey(v)); }


variantForLevel(night) {
if (!night) return 0;
const q = this.ctx.quality, N = this.night;
return N && N.forced > 0 ? N.forced : variantFor(q && q.tier, q && q.software);
}









preparePrograms(v, onProgress, idle) {
const key = this._progKey(v);
if (this._progReady.has(key) || !this.renderer) return Promise.resolve(this._progReady.has(key));
const cur = this._progPrep;
if (cur) {
if (cur.key === key && !cur.dead) return cur.p;
if (cur.idle && !idle) cur.dead = true;
return cur.p.then(() => this.preparePrograms(v, onProgress, idle));
}
const gen = this._ctxGen, N = this.night, t0 = performance.now();
const run = this._progPrep = { key, idle, dead: false, p: null };
const lost = () => !this.renderer || gen !== this._ctxGen || run.dead;
const p = run.p = (async () => {
if (v > 0 && N) N.attach(this.scene);
await this._compileChunked(this._committedParams, !!(this.composer && this._composerOn), idle ? TIER_COMPILE : WARMUP_COMPILE, onProgress, null, v, run);
if (lost()) return false;
const list = [];
this.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) list.push(o); });
const t1 = performance.now();
if (v > 0 && N) N.prime();
await this._warmDrawChunked(list, WARMUP_DRAW_MS, null, run, v);
if (!lost()) await this._warmDrawChunked(list, 0, null, run, v, true);
if (N) N.endWarm();
await new Promise((r) => nextFrame(() => nextFrame(r)));
if (lost()) return false;
if (this._progKey(v) === key) this._progReady.add(key);
this.lastPrep = { key, compileMs: Math.round(t1 - t0), drawMs: Math.round(performance.now() - t1) };
return this._progReady.has(key);
})();
const done = () => { if (this._progPrep === run) this._progPrep = null; };
p.then(done, done);
return p;
}






setNight(on, seconds) {
const N = this.night;
if (!N) return;
const pre = this._progPrep;
if (pre && !(on && pre.key === this._progKey(this.variantForLevel(true)))) pre.dead = true;
const d = this._dTarget, j = NIGHT_DISTRICTS.indexOf(d);
if (on) {
const i = j >= 0 ? j : DISTRICTS.indexOf(d);
if (i < 0) { warnOnce('render.nightDistrict', 'setNight: no night table for this district'); return; }
const v = this.variantForLevel(true);
if (!this.programsReady(v)) warnOnce('render.nightUnprepared', 'night shown before render.preparePrograms');
N.enable(true, v, NIGHT.blackout.districts.indexOf(DISTRICTS[i].id) >= 0);
this.setDistrict(NIGHT_DISTRICTS[i], seconds);
const pend = this._pendingTier;
if (pend && pend.variant !== v) this._requestTier(pend.params);
if (N.blackout && this.env) this.env.blackout(NIGHT.blackout.seconds);
} else {
N.enable(false);
if (j >= 0) this.setDistrict(DISTRICTS[j], seconds);
}
if (this.renderer) this.renderer.toneMappingExposure = this._cur[DS_EXPOSURE] + this._nightExposure();
this.lightsVersion++;
}


_nightExposure() { return this.night && this.night.on && !(this.composer && this._composerOn) ? NIGHT.lowExposure : 0; }




















warmup(onProgress) {
if (this._warming) return this._warming.then(() => this.warmup(onProgress));
const run = this._warmupRun(onProgress).catch((err) => {
warnOnce('render.warmup', 'shader warm-up failed: ' + (err && err.message ? err.message : String(err)));
}).then(() => {
this._warming = null;
if (typeof onProgress === 'function') { try { onProgress(1); } catch (_) { } }
});
this._warming = run;
return run;
}

async _warmupRun(onProgress) {
let shown = 0;
const report = (t) => {
if (typeof onProgress !== 'function' || !(t > shown)) return;
shown = t;
try { onProgress(t); } catch (_) { }
};
const r = this.renderer;
if (!r || !this.scene || !this.camera) return;
const q = this.ctx.quality;
const p = this._committedParams || (q && q.params) || QUALITY_TIERS.med;
const toComposer = !!(this.composer && this._composerOn);

try {
await this._compileChunked(p, toComposer, WARMUP_COMPILE, (f) => report(WARMUP_SPLIT * f));
} catch (err) {
warnOnce('render.warmupCompile', 'warm-up compile failed: ' + (err && err.message ? err.message : String(err)));
}
if (!this.renderer) return;
report(WARMUP_SPLIT);

const list = [];
this.scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) list.push(o); });
this._appendDistrictWarm(list);
await this._warmDrawChunked(list, WARMUP_DRAW_MS, (f) => report(WARMUP_SPLIT + (WARMUP_DRAW_END - WARMUP_SPLIT) * f));
if (!this.renderer) return;


await new Promise((resolve) => nextFrame(resolve));
if (!this.renderer) return;
if (this.composer && this._composerOn && this.renderPass) {
const rp = this.renderPass;
rp.enabled = false;
try { this.composer.render(0); } catch (err) {
warnOnce('render.warmupPost', 'warm-up post pass failed: ' + (err && err.message ? err.message : String(err)));
} finally { rp.enabled = true; }
report(WARMUP_DRAW_END + (1 - WARMUP_DRAW_END) * 0.5);
await new Promise((resolve) => nextFrame(resolve));
if (!this.renderer) return;
}

try { this.draw(); } catch (err) {
warnOnce('render.warmupDraw', 'warm-up frame failed: ' + (err && err.message ? err.message : String(err)));
}
this.dirty = true;
this._progReady.add(this._progKey());
report(1);
}





_appendDistrictWarm(list) {
const env = this.env;
if (!env) return 0;
const fn = typeof env.districtWarmList === 'function' ? 'districtWarmList' : (typeof env.warmDistricts === 'function' ? 'warmDistricts' : null);
if (!fn) return 0;
const pairs = [];
let ret = null;
try { ret = env[fn](pairs); } catch (err) {
warnOnce('render.districtWarm', 'env.' + fn + ' failed: ' + (err && err.message ? err.message : String(err)));
return 0;
}
const src = Array.isArray(ret) ? ret : pairs;
let n = 0;
for (let i = 0; i < src.length; i++) {
const e = src[i];
if (e && e.mesh && e.mesh.isObject3D && e.geometry && e.geometry.isBufferGeometry) { list.push(e); n++; }
}
this._districtWarmCount = n;
return n;
}







setRig(name, s) {
const def = name === 'run' ? null : RENDER.rigs[name];
if (name !== 'run' && !def) { warnOnce('render.rig.' + name, 'setRig: unknown rig "' + name + '"'); return; }
if (def) this._rigDef = def;
const sec = Number.isFinite(s) && s >= 0 ? s : this._rigDef.tween;
this._rigName = name;
this._rigTarget = def ? 1 : 0;
this._rigTween = sec;
if (!(sec > 0)) this._rig = this._rigTarget;
const env = this.env;
if (env && typeof env.setFog === 'function') {
const q = this.ctx.quality;
const fogFar = q && q.params ? q.params.fogFar : WORLD.fog.far;
const d = this._dTarget;
try {
if (def && def.fog) env.setFog(def.fog.near, def.fog.far * fogFar / WORLD.fog.far, sec);
else if (!def && d && d.fog) env.setFog(d.fog.near, fogFar * finiteOr(d.fog.farScale, 1), sec);
} catch (_) { }
}
this.dirty = true;
}

get rig() { return this._rigName; }



dollyTo(pos, look, outSec, holdSec, backSec) {
if (this._reducedMotion || !pos || !look) return;
this._dollyPos.copy(pos);
this._dollyLook.copy(look);
this._dollyOut = Math.max(0, outSec || 0);
this._dollyHold = Math.max(0, holdSec || 0);
this._dollyBack = Math.max(0, backSec || 0);
this._dollyStart = theatreNow(this.ctx.time);
this._dollyActive = this._dollyOut + this._dollyHold + this._dollyBack > 0;
}


cancelDolly() { this._dollyActive = false; }



get dollying() { return this._dollyActive; }




setBloomStrength(v) {
let s;
if (Number.isFinite(v)) {
s = Math.max(0, v);
this._bloomHold = this.ctx.time ? this.ctx.time.frame : -1;
} else {
s = this._cur[DS_BLOOM_S];
this._bloomHold = -1;
}
this._bloomStrength = s;
if (this.bloomPass) this.bloomPass.strength = s;
}



setDesaturate(t01) {
const v = Number.isFinite(t01) ? clamp(t01, 0, 1) : 0;
this._desat = v;
if (this.gradePass) this.gradePass.uniforms.uDesat.value = v;
if (this.composer) this.dirty = true;
}



gameOverCamera(on) {
if (on) {
if (!this._goOn) { this._goOn = true; this._goStart = theatreNow(this.ctx.time); }
} else {
this._goOn = false;
}
}



idleCamera(on) {
this._idleOn = !!on;
if (this._idleOn && this._rigTarget !== 0) { this._rigName = 'run'; this._rigTarget = 0; }
}



_solveFraming(py, pz, ly, lz, fovDeg, squadDepth) {
const F = FRAMING;
const tanH = Math.tan(fovDeg * DEG * 0.5);
const dB = Math.atan(F.bottomNdc * tanH);
const dT = Math.atan(F.topNdc * tanH);
const zBack = Math.min(Math.max(0, squadDepth || 0), F.backMaxM);
const zFar = WORLD.spawnZ;
const vy = py - ly, vz = pz - lz;
const vl = Math.hypot(vy, vz) || 1;
const uy = vy / vl, uz = vz / vl;

let back = 0;
if (framingGap(0, py, pz, uy, uz, zBack, zFar, dB, dT) > 0) {
let lo = 0, hi = F.maxPullM;
if (framingGap(hi, py, pz, uy, uz, zBack, zFar, dB, dT) <= 0) {
for (let i = 0; i < F.solveIters; i++) {
const mid = 0.5 * (lo + hi);
if (framingGap(mid, py, pz, uy, uz, zBack, zFar, dB, dT) > 0) lo = mid; else hi = mid;
}
}
back = hi;
}
const cy = py + uy * back, cz = pz + uz * back;
const need = Math.atan2(cy, cz - zBack) - dB;
const pitch0 = Math.atan2(cy - ly, cz - lz);
const maxPitch = Math.atan2(cy, cz - zFar) + dT;
this._frameBackT = back;
this._framePitchT = Math.max(0, Math.min(need, Math.max(maxPitch, pitch0)) - pitch0);
}


worldToScreen(v3, out) {
_v3.copy(v3).project(this.camera);
out.x = (_v3.x * 0.5 + 0.5) * this.size.w;
out.y = (0.5 - _v3.y * 0.5) * this.size.h;
return out;
}


_updateCamera(dt, udt, now, snap) {
const cam = this.camera;
if (!cam) return;
const ctx = this.ctx;
const C = WORLD.camera;
const world = ctx.world;
const sx = world ? world.squadX : 0;
const tween = C.presetTween > 0 ? udt / C.presetTween : 1;


this._presetBlend = approach(this._presetBlend, this.size.portrait ? 0 : 1, snap ? 1 : tween);
this._idleBlend = approach(this._idleBlend, this._idleOn ? 1 : 0, snap ? 1 : tween);
const pt = ease.inOutCubic(this._presetBlend);
const it = ease.inOutCubic(this._idleBlend);


if (snap) {
this._camX = sx; this._lookX = sx;
} else if (dt > 0) {
this._camX = lerpExp(this._camX, sx, C.followRate, dt);
this._lookX = lerpExp(this._lookX, sx, C.lookRate, dt);
}

const P = C.portrait, L = C.landscape;
let px = lerp(P.pos[0], L.pos[0], pt) * this._camX;
let py = lerp(P.pos[1], L.pos[1], pt);
let pz = lerp(P.pos[2], L.pos[2], pt);
let lx = lerp(P.look[0], L.look[0], pt) * this._lookX;
let ly = lerp(P.look[1], L.look[1], pt);
let lz = lerp(P.look[2], L.look[2], pt);
let fov = lerp(this._fovP, this._fovL, pt);


const D = C.countDolly;
const sq = ctx.squad;
const vis = sq && Number.isFinite(sq.visible) ? sq.visible : (world ? world.squadCount : 0);
let dTarget = 0;
if (D && vis > D.ref) dTarget = Math.min(D.maxS, Math.sqrt(vis) - Math.sqrt(D.ref));
if (snap || !(D && D.seconds > 0)) this._countDolly = dTarget;
else this._countDolly = lerpExp(this._countDolly, dTarget, FRAMING.easeRate / D.seconds, udt);
if (D) { py += D.y * this._countDolly; pz += D.z * this._countDolly; }




this._solveFraming(py, pz, ly, lz, fov, world ? world.squadDepth : 0);
const fw = 1 - it;
if (snap) { this._frameBack = this._frameBackT; this._framePitch = this._framePitchT; }
else {
const k = FRAMING.easeRate / Math.max(0.05, C.presetTween);
this._frameBack = lerpExp(this._frameBack, this._frameBackT, k, udt);
this._framePitch = lerpExp(this._framePitch, this._framePitchT, k, udt);
}
if (fw > 0) {
const vy = py - ly, vz = pz - lz;
const vl = Math.hypot(vy, vz) || 1;
const back = this._frameBack * fw;
py += vy / vl * back; pz += vz / vl * back;
const pitch = Math.atan2(py - ly, pz - lz) + this._framePitch * fw;
ly = py - (pz - lz) * Math.tan(pitch);
}


this._rig = approach(this._rig, this._rigTarget, snap || !(this._rigTween > 0) ? 1 : udt / this._rigTween);
const rt = ease.inOutCubic(this._rig);
if (rt > 0) {
const RP = this._rigDef.portrait, RL = this._rigDef.landscape;

const rly = RP.wallFrac > 0 ? RP.pos[1] - (RP.pos[2] - RP.look[2]) * Math.tan(Math.atan2(RP.pos[1], RP.pos[2] - RP.wallZ)
- Math.atan((2 * RP.wallFrac - 1) * Math.tan(this._fovP * DEG * 0.5))) : RP.look[1];

const fp = RP.follow ? lerp(RP.follow[0], RL.follow ? RL.follow[0] : 0, pt) * this._camX : 0, fl = RP.follow ? lerp(RP.follow[1], RL.follow ? RL.follow[1] : 0, pt) * this._lookX : 0;
px = lerp(px, lerp(RP.pos[0], RL.pos[0], pt) + fp, rt); py = lerp(py, lerp(RP.pos[1], RL.pos[1], pt), rt); pz = lerp(pz, lerp(RP.pos[2], RL.pos[2], pt), rt);
lx = lerp(lx, lerp(RP.look[0], RL.look[0], pt) + fl, rt); ly = lerp(ly, lerp(rly, RL.look[1], pt), rt); lz = lerp(lz, lerp(RP.look[2], RL.look[2], pt), rt);
fov = lerp(fov, lerp(this._fovP, verticalFov(RL.hFovDeg, cam.aspect, RL.fovClamp), pt), rt);
}




if (it > 0) {
const T = C.title;
if (T) {
const TL = C.titleLandscape;
const lp = TL ? pt : 0;
const tpx = lerp(T.pos[0] * this._camX, TL ? TL.pos[0] : 0, lp), tlx = lerp(T.look[0] * this._lookX, TL ? TL.look[0] : 0, lp);
const tpy = TL ? lerp(T.pos[1], TL.pos[1], lp) : T.pos[1], tpz = TL ? lerp(T.pos[2], TL.pos[2], lp) : T.pos[2];
const tly = TL ? lerp(T.look[1], TL.look[1], lp) : T.look[1], tlz = TL ? lerp(T.look[2], TL.look[2], lp) : T.look[2];
px = lerp(px, tpx, it); py = lerp(py, tpy, it); pz = lerp(pz, tpz, it);
lx = lerp(lx, tlx, it); ly = lerp(ly, tly, it); lz = lerp(lz, tlz, it);
} else {
py *= 1 - RENDER.idleCameraDrop * it;
}
}



if (this._goOn && !this._reducedMotion) {
const G = RENDER.gameOver;
const e = ease.outCubic(clamp((now - this._goStart) / (G.seconds * 1000), 0, 1));
py -= G.dropM * e;
const a = G.orbitDeg * DEG * e;
const cs = Math.cos(a), sn = Math.sin(a);
const cx = this._lookX;
let ox = px - cx, oz = pz;
px = cx + ox * cs + oz * sn;
pz = -ox * sn + oz * cs;
ox = lx - cx; oz = lz;
lx = cx + ox * cs + oz * sn;
lz = -ox * sn + oz * cs;
}


if (this._dollyActive) {
const t = (now - this._dollyStart) / 1000;
const out = this._dollyOut, hold = this._dollyHold, back = this._dollyBack;
let w;
if (t < out) w = ease.inOutCubic(out > 0 ? t / out : 1);
else if (t < out + hold) w = 1;
else if (t < out + hold + back) w = 1 - ease.inOutCubic(back > 0 ? (t - out - hold) / back : 1);
else { w = 0; this._dollyActive = false; }
if (t < 0) w = 0;
const dp = this._dollyPos, dl = this._dollyLook;
px = lerp(px, dp.x, w); py = lerp(py, dp.y, w); pz = lerp(pz, dp.z, w);
lx = lerp(lx, dl.x, w); ly = lerp(ly, dl.y, w); lz = lerp(lz, dl.z, w);
}


let roll = 0;
const fx = ctx.fx;
if (fx) {
if (typeof fx.getShake === 'function') {
_shake.x = 0; _shake.y = 0; _shake.roll = 0;
fx.getShake(_shake);
if (Number.isFinite(_shake.x)) { px += _shake.x; lx += _shake.x; }
if (Number.isFinite(_shake.y)) { py += _shake.y; ly += _shake.y; }
if (Number.isFinite(_shake.roll)) roll = _shake.roll;
}
if (!this._reducedMotion && typeof fx.getFovKick === 'function') {
const k = fx.getFovKick();
if (Number.isFinite(k)) fov += k;
}
}

cam.position.set(px, py, pz);
_look.set(lx, ly, lz);
cam.lookAt(_look);
if (roll !== 0) cam.rotateZ(roll);
if (Math.abs(cam.fov - fov) > FOV_EPS) { cam.fov = fov; cam.updateProjectionMatrix(); }
cam.updateMatrixWorld();
}





_buildLights(params) {
const S = RENDER.sun, H = RENDER.hemi, f = S.frustum;
const scene = this.scene;
const sun = new DirectionalLight(S.color, S.intensity);
sun.name = 'render.sun';
sun.castShadow = !!params.shadows;
const sc = sun.shadow.camera;
sc.left = f.l; sc.right = f.r; sc.top = f.t; sc.bottom = f.b; sc.near = f.near; sc.far = f.far;
sc.updateProjectionMatrix();
sun.shadow.bias = S.bias;
sun.shadow.normalBias = S.normalBias;
sun.shadow.radius = S.shadowRadiusPcf;
const n = params.shadowMap > 0 ? params.shadowMap : QUALITY_TIERS.med.shadowMap;
sun.shadow.mapSize.set(n, n);
scene.add(sun);
scene.add(sun.target);

const hemi = new HemisphereLight(H.sky, H.ground, H.intensity);
hemi.name = 'render.hemi';
hemi.matrixAutoUpdate = false;
hemi.updateMatrix();
scene.add(hemi);

sun.matrixAutoUpdate = false;
sun.target.matrixAutoUpdate = false;





const bossCore = new PointLight(PALETTE.boss.core, 0.5, POINT_LIGHT_DISTANCE, POINT_LIGHT_DECAY);
bossCore.intensity = 0;
bossCore.name = 'render.bossCore';
bossCore.castShadow = false;
scene.add(bossCore);
const laser = new PointLight(WEAPONS.laser.color, 0.5, POINT_LIGHT_DISTANCE, POINT_LIGHT_DECAY);
laser.intensity = 0;
laser.name = 'render.laser';
laser.castShadow = false;
scene.add(laser);

this.lights.sun = sun; this.lights.hemi = hemi; this.lights.bossCore = bossCore; this.lights.laser = laser;

sun.layers.enable(WARM_LAYER); hemi.layers.enable(WARM_LAYER); bossCore.layers.enable(WARM_LAYER); laser.layers.enable(WARM_LAYER);





sun.layers.enable(OVERLAY_LAYER); hemi.layers.enable(OVERLAY_LAYER); bossCore.layers.enable(OVERLAY_LAYER); laser.layers.enable(OVERLAY_LAYER);


this._setSunAzimuth(0);
this._updateTexelSize();
}



_updateTexelSize() {
const sun = this.lights.sun;
const f = RENDER.sun.frustum;
const sc = sun ? sun.shadow.camera : null;
const n = Math.max(1, sun ? sun.shadow.mapSize.x : 1);
this._texelU = (sc ? sc.right - sc.left : f.r - f.l) / n;
this._texelV = (sc ? sc.top - sc.bottom : f.t - f.b) / n;
}



_updateSun(squadX) {
const sun = this.lights.sun;
if (!sun) return;
let ax = Number.isFinite(squadX) ? squadX : 0, ay = 0, az = 0;
if (sun.castShadow && this._texelU > 0 && this._texelV > 0) {
const u = ax * this._lxX, v = ax * this._lyX;
const du = Math.round(u / this._texelU) * this._texelU - u;
const dv = Math.round(v / this._texelV) * this._texelV - v;
ax += du * this._lxX + dv * this._lyX;
ay += du * this._lxY + dv * this._lyY;
az += du * this._lxZ + dv * this._lyZ;
}
sun.target.position.set(ax, ay, az);
sun.position.set(ax + this._sunOffX, ay + this._sunOffY, az + this._sunOffZ);
sun.updateMatrix();
sun.target.updateMatrix();
sun.updateMatrixWorld();
sun.target.updateMatrixWorld();
}





_buildBlobShadows() {
const geo = new CircleGeometry(RENDER.blobShadow.radius, 12);
geo.rotateX(-Math.PI / 2);

this._blobOwnMat = new MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: RENDER.blobShadow.opacity, depthWrite: false });
const mesh = new InstancedMesh(geo, this._blobOwnMat, BLOB_CAP);
mesh.name = 'render.blobShadows';
mesh.instanceMatrix.setUsage(DynamicDrawUsage);
mesh.frustumCulled = false;
mesh.castShadow = false;
mesh.receiveShadow = false;
mesh.matrixAutoUpdate = false;
mesh.renderOrder = 1;
mesh.count = BLOB_CAP;
mesh.visible = false;
this._blobArr = mesh.instanceMatrix.array;
this._zeroBlobs();
this.scene.add(mesh);
this.blobShadows = mesh;
}

_attachBlobMaterial() {
const m = this.materials;
if (!m || typeof m.blobShadow !== 'function') return;
try {
const mat = m.blobShadow();
if (mat) {
this.blobShadows.material = mat;
if (this._blobOwnMat) { this._blobOwnMat.dispose(); this._blobOwnMat = null; }
}
} catch (err) { warnOnce('render.blobMat', 'materials.blobShadow failed: ' + (err && err.message)); }
}


_zeroBlobs() {
const a = this._blobArr;
a.fill(0);
for (let i = 0; i < BLOB_CAP; i++) { a[i * 16 + 5] = 1; a[i * 16 + 15] = 1; }
this._blobMin = 0; this._blobMax = BLOB_CAP - 1;
}

_setBlobActive(on) {
if (!this.blobShadows || on === this._blobActive) return;
this._blobActive = on;
this.blobShadows.visible = on;
if (on) this._zeroBlobs();
}


blobShadowSlot(i, x, z, scale) {
if (!this._blobActive) return;
const k = i | 0;
if (k < 0 || k >= BLOB_CAP) return;
const s = scale > 0 && Number.isFinite(scale) ? scale : 0;
const a = this._blobArr, o = k * 16;
a[o] = s; a[o + 10] = s;
a[o + 12] = s > 0 ? x : 0; a[o + 13] = BLOB_Y; a[o + 14] = s > 0 ? z : 0;
if (k < this._blobMin) this._blobMin = k;
if (k > this._blobMax) this._blobMax = k;
}

_flushBlobs() {
if (!this._blobActive || this._blobMax < this._blobMin) return;
markRange(this.blobShadows.instanceMatrix, this._blobRange, this._blobMin * 16, (this._blobMax - this._blobMin + 1) * 16);
this._blobMin = BLOB_CAP; this._blobMax = -1;
}





_readSettings() {
let s = null;
try { s = this.ctx.save ? this.ctx.save.settings : null; } catch (_) { s = null; }
let hc = !!(s && s.hcGates);
if (!s) {
try { hc = typeof document !== 'undefined' && document.documentElement.classList.contains('hc-gates'); } catch (_) { hc = false; }
}
this._hc = hc;
this._reducedMotion = resolveReducedMotion(s ? s.reducedMotion : null);
}


_applyHighContrast(on) {
this._hc = !!on;
const m = this.materials;
if (!m) return;
try {
if (typeof m.setHighContrast === 'function') {
m.setHighContrast(this._hc);
} else if (typeof m.gatePanel === 'function') {
const mat = m.gatePanel();
if (mat && mat.uniforms && mat.uniforms.uOpacity) mat.uniforms.uOpacity.value = this._hc ? GATE_RULES.panel.opacityHC : GATE_RULES.panel.opacity;
}
} catch (err) { warnOnce('render.hc', 'high-contrast gates could not be applied: ' + (err && err.message)); }
this.dirty = true;
}

_handleSettings(p) {
if (!p) return;
if (p.key === 'hcGates') {
this._applyHighContrast(p.value === true || p.value === 'true' || p.value === 1);
} else if (p.key === 'reducedMotion') {
const v = p.value === 'true' ? true : (p.value === 'false' ? false : p.value);
this._reducedMotion = resolveReducedMotion(v);
if (this._reducedMotion) this._dollyActive = false;
this.dirty = true;
}
}


_handleQuality(p) {
const q = this.ctx.quality;
const params = p && p.params ? p.params : (q ? q.params : null);
if (!params) return;
this.applyQuality(params);
}

_installCallProbe() {
const sky = this.env ? this.env.sky : null;
if (!sky || typeof sky.onBeforeRender !== 'function') return;
const self = this;
const prev = sky.onBeforeRender;


sky.onBeforeRender = function onSkyBeforeRender(renderer, scene, camera, geometry, material, group) {
if (self._mainStart < 0) self._mainStart = renderer.info.render.calls;
prev.call(this, renderer, scene, camera, geometry, material, group);
};
}

_progress(t) {
const ui = this.ctx.ui;
if (ui && typeof ui.setBootProgress === 'function') {
try { ui.setBootProgress(t); } catch (_) { }
}
}




add(obj) { if (this.scene && obj) this.scene.add(obj); return obj; }

remove(obj) { if (this.scene && obj) this.scene.remove(obj); return obj; }

get digitAtlas() { return this.textures ? this.textures.digitAtlas : null; }
get glow() { return this.textures ? this.textures.glow : null; }
get icons() { return this.textures ? this.textures.icons : null; }
glyphUV(ch, out) { if (this.textures) this.textures.glyphUV(ch, out); }
iconUV(id, out) { if (this.textures) this.textures.iconUV(id, out); }
iconDataURL(id, px) { return this.textures ? this.textures.iconDataURL(id, px) : ''; }

get bloomStrength() { return this._bloomStrength; }
get reducedMotion() { return this._reducedMotion; }









rebuild() {
const r = this.renderer;
if (!r) return;
r.outputColorSpace = SRGBColorSpace;
r.toneMapping = ACESFilmicToneMapping;
r.toneMappingExposure = this._cur[DS_EXPOSURE] + this._nightExposure();
r.info.autoReset = false;
r.shadowMap.enabled = true;
if (this._shadowType >= 0) r.shadowMap.type = this._shadowType;
if (this.scene && this.scene.fog) r.setClearColor(this.scene.fog.color, 1); else r.setClearColor(RENDER.fogColor, 1);
const pend = this._pendingTier;
this._cancelPendingTier();
this._dropLostContextObjects();
this._progReady.clear();
this._ctxGen++;
const s = this.size;
if (s.w > 0 && s.h > 0) {
r.getSize(_v2);
if (r.getPixelRatio() !== s.dpr || _v2.x !== s.w || _v2.y !== s.h) {
r.setPixelRatio(s.dpr);
r.setSize(s.w, s.h, false);
}
}
const q = this.ctx.quality;
const p = pend ? pend.params : (this._committedParams || (q && q.params) || null);
if (p) this._applyTierState(p);


this._applyDistrictState(true);
r.shadowMap.needsUpdate = true;
if (this.textures) this.textures.restoreAll();
if (this.blobShadows) { this._blobMin = 0; this._blobMax = BLOB_CAP - 1; this.blobShadows.instanceMatrix.needsUpdate = true; }
this.dirty = true;
}

dispose() {
this._cancelPendingTier();
if (this._warmTarget) { this._warmTarget.dispose(); this._warmTarget = null; }
if (this._passGeo) { this._passGeo.dispose(); this._passGeo = null; }
this._depthProbes.forEach((m) => m.dispose());
this._depthProbes.clear();
if (this._staleBloom) { this._staleBloom.dispose(); this._staleBloom = null; }
for (let i = 0; i < this._unsubs.length; i++) {
const u = this._unsubs[i];
if (typeof u === 'function') { try { u(); } catch (_) { } }
}
this._unsubs.length = 0;
const ev = this.ctx.events;
if (ev && typeof ev.off === 'function') {
try { ev.off('quality:change', this._onQuality); ev.off('settings:change', this._onSettings); } catch (_) { }
}
this._disposeComposer();
if (this.gradePass) { this.gradePass.dispose(); this.gradePass = null; }
if (this.renderPass) { this.renderPass.dispose(); this.renderPass = null; }
if (this.blobShadows) {
if (this.scene) this.scene.remove(this.blobShadows);
this.blobShadows.geometry.dispose();
this.blobShadows.dispose();
if (this._blobOwnMat) { this._blobOwnMat.dispose(); this._blobOwnMat = null; }
this.blobShadows = null;
}
if (this.night) { this.night.dispose(); this.night = null; }
if (this.env && typeof this.env.dispose === 'function') { try { this.env.dispose(); } catch (_) { } }
if (this.materials && typeof this.materials.dispose === 'function') { try { this.materials.dispose(); } catch (_) { } }
if (this.textures) this.textures.dispose();
const L = this.lights;
if (L.sun && L.sun.shadow && L.sun.shadow.map) { L.sun.shadow.map.dispose(); L.sun.shadow.map = null; }
if (this.renderer) { this.renderer.dispose(); this.renderer = null; }
this.composer = null;
this._inited = false;
}
}
