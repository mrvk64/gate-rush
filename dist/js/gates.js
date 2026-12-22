/* Gate Rush 1.7.1 (c) 2026 mrvk64. All rights reserved. */















































































import {
InstancedMesh, InstancedBufferAttribute, PlaneGeometry, BoxGeometry, MeshBasicMaterial, MeshStandardMaterial,
ShaderMaterial, Color, AdditiveBlending, DoubleSide, DynamicDrawUsage,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WORLD, SQUAD, FIRE, GATE_RULES, PALETTE, RENDER } from './data.js';




const GATE_POOL = GATE_RULES.pool;
const EVENT_POOL = GATE_RULES.eventPool;
const GLYPH_POOL = GATE_RULES.glyphPool;
const GLYPHS_PER_GATE_MAX = 8;
const HIT_INSET_M = GATE_RULES.panel.hitInset;
const INTAKE_WINDOW_S = GATE_RULES.intakeWindowS;
const FAR_EMISSIVE = GATE_RULES.frame.farEmissive;
const ARMED_EMISSIVE = GATE_RULES.frame.armedEmissive;
const GLOW_GAIN_BLOOM = GATE_RULES.glow.gainBloom;
const GLOW_GAIN_LOW = GATE_RULES.glow.gainLow;
const GLOW_FAR_FRAC = GATE_RULES.glow.farFrac;
const GLOW_SCALE = GATE_RULES.glow.scale;
const GLOW_PULSE_HZ = GATE_RULES.glow.pulseHz;
const GLOW_PULSE_AMP = GATE_RULES.glow.pulseAmp;
const TEXT_FIT = GATE_RULES.glyph.fit;
const ICON_H = GATE_RULES.glyph.h4;
const SPECIAL_ICON = 1.05;
const INERT_POP_TIME = -1e4;
const Z_GLOW = -0.05;
const Z_GLYPH = 0.03;
const Z_BADGE = 0.14;






const LABEL_YIELD_S = GATE_RULES.glyph.labelYieldS > 0 ? GATE_RULES.glyph.labelYieldS : 0.1;
const LABEL_YIELD_MARGIN = GATE_RULES.glyph.labelYieldMargin > 0 ? GATE_RULES.glyph.labelYieldMargin : 1.1;
const HIT_FLASH_CAP = GATE_RULES.fx.hitFlashCap;
const FLASH_ATTEN_HITS = GATE_RULES.fx.flashAttenHits;
const FLIP_FLASH_PEAK = GATE_RULES.fx.flipFlashPeak;
const NO_FOG = 1e6;
const FAR_PAST = -1e3;
const EPS = 1e-6;

const INTAKE_CAP = GATE_RULES.intakePerSec * INTAKE_WINDOW_S;



const REACH_FLAG = 2;

const RING_CLOSE = 0.5;
const REACH_TAU_S = GATE_RULES.reach.rateTauS;
const REACH_MIN_RATE = GATE_RULES.reach.minRate;
const INTAKE_PER_SEC = GATE_RULES.intakePerSec;



const DIV_LAST = GATE_RULES.div.ladder.length - 1;
const DIV_TOP_FINAL = GATE_RULES.div.stepFraction.flipBlock >= 1;

const ATTN_GAIN = GATE_RULES.fx.attnGain;
const ATTN_W = GATE_RULES.fx.attnRadPerS;
const CAMERA_Z = WORLD.camera.portrait.pos[2];




const SINK = WORLD.idleGateSink || null;
const SINK_PAD = SINK && SINK.z0Pad >= 0 ? SINK.z0Pad : 0.5;
const SINK_RATE = SINK && SINK.rate > 0 ? SINK.rate : 2;
const SINK_FREE_Y = GATE_RULES.panel.bottom + GATE_RULES.panel.h + GATE_RULES.glyph.badgeLift + GATE_RULES.glyph.icon * 0.5;


const OP_PLUS = 0, OP_MINUS = 1, OP_MULT = 2, OP_DIV = 3, OP_ITEM = 4, OP_SPRINT = 5, OP_WALL = 6, OP_MAX = 7;


const OP_STR = ['+', '-', 'x', '/', 'item', 'sprint', 'wall', 'max'];
const LAYOUT_STR = ['single', 'pair', 'triple'];
const ST_FAR = 0, ST_ARMED = 1, ST_LOCKED = 2, ST_PASSED = 3, ST_MISSED = 4;
const STATE_STR = ['far', 'armed', 'locked', 'passed', 'missed'];

const T_PLUS = 0, T_MULT = 1, T_MINUS = 2, T_DIV = 3, T_ZERO = 4, T_ITEM = 5, T_SPRINT = 6, T_WALL = 7;
const TYPE_KEYS = ['plus', 'mult', 'minus', 'div', 'zero', 'item', 'sprint', 'wall'];
const MAX_FLAG = 8, PILL_FLAG = 16;


const G_PLUS = 10, G_MINUS = 11, G_TIMES = 12, G_DIV = 13, G_M = 14, G_A = 15, G_X = 16;
const GLYPH_CHARS = RENDER.atlas.rows[0].concat(RENDER.atlas.rows[1]);
const GLYPH_COUNT = GLYPH_CHARS.length;




const P_EVENT = { eventId: 0, layout: 'pair', z: -0, hint: null };
const P_SPAWN = { gate: null, eventId: 0, laneIndex: 0, laneCount: 0 };
const P_HIT = { gate: null, value: 0, prev: -0, weight: -0, x: -0, y: -0, z: -0 };
const P_GATE = { gate: null };
const P_STEP = { gate: null, mult: 0 };
const P_COMMIT = { gate: null, lane: 0 };
const P_OTHER = { op: '+', value: 0, wouldBe: -0 };
const P_PASS = { gate: null, op: '+', value: 0, before: 0, after: 0, x: -0, z: -0, other: null };
const P_COIN = { amount: -0, x: -0, y: -0, z: -0, source: 'gate' };
const LANES_BY_COUNT = [[], [null], [null, null], [null, null, null]];
const ACTIVE_EVENT = { id: 0, layout: 'pair', z: -0, lanes: LANES_BY_COUNT[0] };

const LIVE_ROWS = [];
for (let i = 0; i < GATE_RULES.eventPool; i++) {
const byCount = [[], [null], [null, null], [null, null, null]];
LIVE_ROWS.push({ id: 0, layout: 'pair', z: -0, lanes: byCount[0], _byCount: byCount });
}
const UV_OUT = { u0: -0, v0: -0, u1: -0, v1: -0, advance: -0 };
const RGB_OUT = new Float32Array(3);
const COLOR_A = new Color();


function makeView() {
return { id: 0, op: '+', value: 0, base: 0, mult: 1, x: 0, z: 0, lane: 0, layout: 'pair', state: 'far',
maxed: false, flipped: false, item: null, hintOnHit: null, hintOnPass: null, hintIfOtherBetter: null };
}






const MA = new Float64Array(6);


function setMat(arr, i) {
const o = i * 16;
arr[o] = MA[3]; arr[o + 1] = 0; arr[o + 2] = 0; arr[o + 3] = 0;
arr[o + 4] = 0; arr[o + 5] = MA[4]; arr[o + 6] = 0; arr[o + 7] = 0;
arr[o + 8] = 0; arr[o + 9] = 0; arr[o + 10] = MA[5]; arr[o + 11] = 0;
arr[o + 12] = MA[0]; arr[o + 13] = MA[1]; arr[o + 14] = MA[2]; arr[o + 15] = 1;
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
attr.version++;
}






function intValueAt(arr, i) {
const v = arr[i];
return v >= 0 ? Math.floor(v + EPS) : -Math.ceil(-v - EPS);
}

const TU = new Float64Array(1);
const SQX = new Float64Array(1);
const SEG_IN = new Float64Array(4);
const NEED = new Float64Array(1);
const PEN = new Float64Array(1);









const QUAD_VERT = `
  attribute vec4 iUv; attribute vec3 iColor;
  varying vec2 vUv; varying vec3 vColor; varying float vFogDepth;
  void main() {
    vUv = vec2(mix(iUv.x, iUv.z, uv.x), mix(iUv.y, iUv.w, uv.y));
    vColor = iColor;
    #ifdef USE_INSTANCING
      vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    #else
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
    #endif
    vFogDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }`;
const QUAD_FRAG = `
  uniform sampler2D uMap; uniform float uHasMap;
  uniform vec3 fogColor; uniform float fogNear; uniform float fogFar;
  varying vec2 vUv; varying vec3 vColor; varying float vFogDepth;
  void main() {
    vec4 t = uHasMap > 0.5 ? texture2D(uMap, vUv) : vec4(1.0, 1.0, 1.0, 0.85);
    // round 7: coverage × min(1, colour peak) — the item icon (iColor white × its label-yield fade) fades out as a whole
    // (premultiplied: rgb and alpha scale together); an LDR colour ≥ 1 is unchanged
    float k = clamp(max(vColor.r, max(vColor.g, vColor.b)), 0.0, 1.0);
    float a = t.a * k;
    if (a < 0.02) discard;
    vec3 rgb = t.rgb * vColor;
    rgb = mix(rgb, fogColor * a, smoothstep(fogNear, fogFar, vFogDepth));
    gl_FragColor = vec4(rgb, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;






function makeQuadMaterial(map, uvAttr, toneMapped = false) {
const m = new ShaderMaterial({
vertexShader: uvAttr === 'iUv' ? QUAD_VERT : QUAD_VERT.split('iUv').join(uvAttr), fragmentShader: QUAD_FRAG,
uniforms: {
uMap: { value: map || null }, uHasMap: { value: map ? 1 : 0 },
fogColor: { value: new Color() }, fogNear: { value: NO_FOG }, fogFar: { value: NO_FOG + 1 },
},


transparent: true, premultipliedAlpha: true, depthWrite: false, side: DoubleSide, toneMapped: !!toneMapped, fog: true,
});
m.forceSinglePass = true;
return m;
}

export class Gates {
constructor(ctx) {
this.ctx = ctx;
this._inited = false;
}




init() {
const ctx = this.ctx;
const N = GATE_POOL, E = EVENT_POOL;


this._op = new Uint8Array(N);
this._valueF = new Float32Array(N);
this._base = new Int32Array(N);
this._cap = new Float32Array(N);
this._flipCap = new Float32Array(N);
this._stepCost = new Float32Array(N);
this._baseMult = new Int32Array(N);
this._mult = new Int32Array(N);
this._hits = new Float32Array(N);
this._intake = new Float32Array(N);
this._state = new Uint8Array(N);
this._x = new Float64Array(N);
this._z = new Float64Array(N);
this._lane = new Uint8Array(N);
this._layout = new Uint8Array(N);
this._eventSlot = new Int32Array(N);
this._item = new Array(N).fill(null);
this._maxed = new Uint8Array(N);
this._flipped = new Uint8Array(N);
this._popTime = new Float32Array(N);
this._flashTime = new Float32Array(N);
this._recentHits = new Float32Array(N);
this._stepTime = new Float32Array(N);
this._flipTime = new Float32Array(N);
this._maxTime = new Float32Array(N);
this._armTime = new Float32Array(N);
this._divStage = new Int8Array(N);
this._decorative = new Uint8Array(N);
this._generation = new Uint32Array(N).fill(1);
this._live = new Uint8Array(N);
this._maxCoinAcc = new Float32Array(N);
this._maxCoinPaid = new Int32Array(N);
this._glowPhase = new Float32Array(N);
this._curType = new Int8Array(N);
this._rampFromType = new Int8Array(N);
this._rampStart = new Float32Array(N);
this._hintOnHit = new Array(N).fill(null);
this._hintOnPass = new Array(N).fill(null);
this._hintIfOtherBetter = new Array(N).fill(null);

this._wAcc = new Float32Array(N);
this._rate = new Float32Array(N);

this._liveSlots = new Int32Array(N);
this._livePos = new Int32Array(N).fill(-1);
this._liveCount = 0;

this._glyphIdx = new Uint8Array(N * GLYPHS_PER_GATE_MAX);
this._hasOp = new Uint8Array(N);
this._textCount = new Uint8Array(N);
this._glyphCountOf = new Uint8Array(N);
this._digitH = new Float32Array(N);
this._opH = new Float32Array(N);
this._textW = new Float32Array(N);
this._textDx = new Float32Array(N);
this._iconDx = new Float32Array(N);
this._glyphScale = 1;
this._hasBadge = new Uint8Array(N);
this._textDirty = new Uint8Array(N);
this._textFade = new Float32Array(N).fill(1);
this._fadeT = 0.5; this._fadeT = 0;
this._cam = null;
this._iconUV = new Float32Array(N * 4);
this._hasIcon = new Uint8Array(N);
this._views = new Array(N);
for (let i = 0; i < N; i++) this._views[i] = makeView();


this._evLayout = new Uint8Array(E);
this._evLaneCount = new Uint8Array(E);
this._evGates = new Int32Array(E * 3).fill(-1);
this._evResolved = new Uint8Array(E);
this._evDecal = new Int32Array(E).fill(-1);
this._evDecalLane = new Int8Array(E).fill(-1);
this._evDecalType = new Int8Array(E).fill(-1);
this._evLockedLane = new Int8Array(E).fill(-1);
this._evDecorative = new Uint8Array(E);
this._evAttnUntil = new Float64Array(E);
this._evGen = new Uint32Array(E).fill(1);
this._evLive = new Uint8Array(E);
this._evLiveSlots = new Int32Array(E);
this._evLivePos = new Int32Array(E).fill(-1);
this._evLiveCount = 0;


this._laneCenters = {
single: Float32Array.from(WORLD.laneCenters.single),
pair: Float32Array.from(WORLD.laneCenters.pair),
triple: Float32Array.from(WORLD.laneCenters.triple),
};

this._laneTables = [WORLD.laneCenters.single, WORLD.laneCenters.pair, WORLD.laneCenters.triple];
this._laneWidths = [WORLD.laneWidth.single, WORLD.laneWidth.pair, WORLD.laneWidth.triple];


this._tintRGB = new Float32Array(TYPE_KEYS.length * 3);
this._tintHex = new Int32Array(TYPE_KEYS.length);
for (let t = 0; t < TYPE_KEYS.length; t++) {
const hex = GATE_RULES.colors[TYPE_KEYS[t]].tint;
this._tintHex[t] = hex;
COLOR_A.setHex(hex);
this._tintRGB[t * 3] = COLOR_A.r; this._tintRGB[t * 3 + 1] = COLOR_A.g; this._tintRGB[t * 3 + 2] = COLOR_A.b;
}
COLOR_A.setHex(GATE_RULES.colors.max);
this._maxRGB = new Float32Array([COLOR_A.r, COLOR_A.g, COLOR_A.b]);
COLOR_A.setHex(PALETTE.glyph.fill);
this._glyphRGB = new Float32Array([COLOR_A.r, COLOR_A.g, COLOR_A.b]);


this._glyphUV = new Float32Array(GLYPH_COUNT * 4);
this._glyphAdv = new Float32Array(GLYPH_COUNT);
this._glyphAspect = new Float32Array(GLYPH_COUNT);
this._buildGlyphCache();


this._buildMeshes();

this._fx = ctx.fx || null;
this._inited = true;
this._primeRender();
return this;
}









_primeRender() {
const time = this.ctx.time;
const t = time && time.elapsed > 0 ? time.elapsed : 0;
const ids = [
this.spawnEvent({ layout: 'pair', z: -30.37, decorative: true, lanes: [{ op: '+', value: 12, cap: 48 }, { op: 'x', value: 2, step: 13.5 }] }),
this.spawnEvent({ layout: 'triple', z: -20.61, decorative: true, lanes: [{ op: '-', value: 7 }, { op: '/', value: 3, step: 8.5 }, { op: 'item', item: 'weapon.shotgun' }] }),
this.spawnEvent({ layout: 'single', z: -11.13, decorative: true, lanes: [{ op: 'max', value: 640, cap: 670 }] }),
];
if (ids[0] < 0 || ids[1] < 0 || ids[2] < 0) { this.reset(); return; }
const last = GATE_RULES.div.ladder.length - 1;
const th = time && typeof time.theatre === 'number' ? time.theatre : 0;
for (let pass = 0; pass < 3; pass++) {


for (let k = 0; k < ids.length; k++) this._evAttnUntil[ids[k] & 0xFFF] = pass < 2 ? th + 6e4 : 0;
for (let i = 0; i < this._liveCount; i++) {
const g = this._liveSlots[i];
const op = this._op[g];
this._rate[g] = pass < 2 ? 37.5 : 0.25;
this._state[g] = pass === 0 ? ST_ARMED : (pass === 1 ? ST_LOCKED : (i % 2 === 0 ? ST_PASSED : ST_FAR));
const live = pass < 2 ? 1 : 0;
this._flashTime[g] = live ? t - 0.031 : FAR_PAST;
this._popTime[g] = live ? t - 0.023 : FAR_PAST;
this._flipTime[g] = live ? t - 0.057 : FAR_PAST;
this._stepTime[g] = live ? t - 0.071 : FAR_PAST;
this._maxTime[g] = live ? t - 0.049 : FAR_PAST;
this._rampStart[g] = pass === 0 ? t - 0.13 : (pass === 1 ? t - 0.31 : FAR_PAST);
this._rampFromType[g] = pass === 0 ? T_MINUS : T_DIV;
this._recentHits[g] = 2.37;
this._hits[g] = 3.71;
if (op === OP_PLUS && pass > 0) { this._maxed[g] = 1; this._valueF[g] = this._cap[g]; this._textDirty[g] = 1; }
if (op === OP_MULT && pass === 1) { this._mult[g] = this._cap[g] > 0 ? this._cap[g] : this._mult[g]; this._textDirty[g] = 1; }
if (op === OP_DIV) { this._divStage[g] = pass === 0 ? 0 : last; if (pass === 2) { this._flipped[g] = 1; this._mult[g] = 2; } this._textDirty[g] = 1; }
if (op === OP_MINUS && pass > 0) { this._flipped[g] = 1; this._valueF[g] = 3.5; this._textDirty[g] = 1; }
this._updateTint(g);
}


for (let n = 0; n < 4; n++) { this.render(0.37); this.render(0.81); }
}

const seg = SEG_IN, out = { gate: null, t: 0.5, x: 0.5, y: 0.5, z: 0.5 };
for (let i = 0; i < this._liveCount; i++) { const g = this._liveSlots[i]; this._decorative[g] = 0; this._state[g] = ST_ARMED; }
for (let n = 0; n < 12; n++) {
seg[0] = -2.03; seg[1] = -0.5; seg[2] = -1.91; seg[3] = -45.5; this.hitTestSeg(seg, out);
seg[0] = 0.07; seg[1] = -0.5; seg[2] = 0.07; seg[3] = -45.5; this.hitTestSeg(seg, out);
seg[0] = 7.5; seg[1] = -0.5; seg[2] = 7.9; seg[3] = -45.5; this.hitTestSeg(seg, out);
}
out.gate = null;
this.reset();
}


_buildGlyphCache() {
const tex = this.ctx.render && this.ctx.render.textures;
const atlasW = RENDER.textures.digitAtlas[0], atlasH = RENDER.textures.digitAtlas[1];
const cellW = RENDER.atlas.cell[0], cellH = RENDER.atlas.cell[1], inset = RENDER.atlas.insetPx;
for (let g = 0; g < GLYPH_COUNT; g++) {
const ch = GLYPH_CHARS[g];
let ok = false;
if (tex && typeof tex.glyphUV === 'function') {
try {
tex.glyphUV(ch, UV_OUT);
ok = Number.isFinite(UV_OUT.u0) && Number.isFinite(UV_OUT.advance) && UV_OUT.advance > 0 && UV_OUT.u1 > UV_OUT.u0;
} catch (_) { ok = false; }
}
if (!ok) {

const row = g < 10 ? 0 : 1, col = g < 10 ? g : g - 10;
UV_OUT.u0 = (col * cellW + inset) / atlasW;
UV_OUT.u1 = ((col + 1) * cellW - inset) / atlasW;
UV_OUT.v1 = 1 - (row * cellH + inset) / atlasH;
UV_OUT.v0 = 1 - ((row + 1) * cellH - inset) / atlasH;
const adv = RENDER.atlas.advance;
UV_OUT.advance = g < 10 ? adv.digit : (adv[ch] !== undefined ? adv[ch] : adv.digit);
}
this._glyphUV[g * 4] = UV_OUT.u0; this._glyphUV[g * 4 + 1] = UV_OUT.v0;
this._glyphUV[g * 4 + 2] = UV_OUT.u1; this._glyphUV[g * 4 + 3] = UV_OUT.v1;
this._glyphAdv[g] = UV_OUT.advance;
const du = Math.abs(UV_OUT.u1 - UV_OUT.u0) * atlasW, dv = Math.abs(UV_OUT.v1 - UV_OUT.v0) * atlasH;
this._glyphAspect[g] = dv > 0 ? du / dv : (cellW - 2 * inset) / (cellH - 2 * inset);
}
}


_buildMeshes() {
const ctx = this.ctx;
const render = ctx.render || null;
const models = ctx.models || null;
const mats = render && render.materials ? render.materials : null;
const tex = render && render.textures ? render.textures : null;
const geo = models && models.geo ? models.geo : null;
const N = GATE_POOL;
this._ownGeos = [];
this._ownMats = [];


const frameGeo = geo && geo.gateFrame ? geo.gateFrame.clone() : this._fallbackFrameGeo();
this._ownGeos.push(frameGeo);
this._iFrame = tagRange(new InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(DynamicDrawUsage));
frameGeo.setAttribute('iFrame', this._iFrame);
let frameMat = null;
if (mats && typeof mats.gateFrame === 'function') { try { frameMat = mats.gateFrame(); } catch (_) { frameMat = null; } }
if (!frameMat) {
frameMat = new MeshStandardMaterial({
color: GATE_RULES.colors.plus.frame, emissive: GATE_RULES.colors.plus.frame, emissiveIntensity: RENDER.gateFrameEmissive * FAR_EMISSIVE,
roughness: PALETTE.material.metal.roughness, metalness: PALETTE.material.metal.metalness,
});
this._ownMats.push(frameMat);
}
this.frames = this._makeInstanced(frameGeo, frameMat, N, 0);


const panelGeo = geo && geo.gatePanel ? geo.gatePanel.clone() : new PlaneGeometry(GATE_RULES.panel.w, GATE_RULES.panel.h);
this._ownGeos.push(panelGeo);
this._iPanel = tagRange(new InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(DynamicDrawUsage));
this._iScale = tagRange(new InstancedBufferAttribute(new Float32Array(N).fill(1), 1).setUsage(DynamicDrawUsage));
panelGeo.setAttribute('iPanel', this._iPanel);
panelGeo.setAttribute('iScale', this._iScale);
let panelMat = null;
if (mats && typeof mats.gatePanel === 'function') { try { panelMat = mats.gatePanel(); } catch (_) { panelMat = null; } }

if (!panelMat) {
panelMat = new MeshBasicMaterial({ color: 0xFFFFFF, transparent: true, opacity: GATE_RULES.panel.opacity, side: DoubleSide, depthWrite: false });
this._ownMats.push(panelMat);
this._panelFallbackColor = tagRange(new InstancedBufferAttribute(new Float32Array(N * 3), 3).setUsage(DynamicDrawUsage));
} else {
this._panelFallbackColor = null;
}
this.panels = this._makeInstanced(panelGeo, panelMat, N, 2);
if (this._panelFallbackColor) this.panels.instanceColor = this._panelFallbackColor;


const glowGeo = new PlaneGeometry(1, 1);
this._ownGeos.push(glowGeo);
const glowMat = new MeshBasicMaterial({
color: 0xFFFFFF, transparent: true, blending: AdditiveBlending, depthWrite: false, toneMapped: false, side: DoubleSide, fog: false,
});


glowMat.forceSinglePass = true;
if (tex && tex.glow) glowMat.map = tex.glow;
this._ownMats.push(glowMat);
this.glows = this._makeInstanced(glowGeo, glowMat, N, 1);
this.glows.instanceColor = tagRange(new InstancedBufferAttribute(new Float32Array(N * 3), 3).setUsage(DynamicDrawUsage));


const glyphGeo = new PlaneGeometry(1, 1);
this._ownGeos.push(glyphGeo);
this._iGlyph = tagRange(new InstancedBufferAttribute(new Float32Array(GLYPH_POOL * 4), 4).setUsage(DynamicDrawUsage));
this._iPopTime = new InstancedBufferAttribute(new Float32Array(GLYPH_POOL).fill(INERT_POP_TIME), 1);
this._iColor = tagRange(new InstancedBufferAttribute(new Float32Array(GLYPH_POOL * 3), 3).setUsage(DynamicDrawUsage));
glyphGeo.setAttribute('iGlyph', this._iGlyph);
glyphGeo.setAttribute('iPopTime', this._iPopTime);
glyphGeo.setAttribute('iColor', this._iColor);
let glyphMat = null;
if (mats && typeof mats.glyph === 'function') {
try {
const shared = mats.glyph(false);
if (shared && shared.isShaderMaterial && shared.uniforms) {



glyphMat = shared.clone();
const keys = Object.keys(shared.uniforms);
for (let k = 0; k < keys.length; k++) {
const key = keys[k];
glyphMat.uniforms[key] = key === 'uBillboard' ? { value: 0 } : shared.uniforms[key];
}
this._ownMats.push(glyphMat);
} else if (shared) {
glyphMat = shared;
}
} catch (_) { glyphMat = null; }
}
if (!glyphMat) {
glyphMat = makeQuadMaterial(tex && tex.digitAtlas ? tex.digitAtlas : null, 'iGlyph');
this._ownMats.push(glyphMat);
}
this.glyphs = this._makeInstanced(glyphGeo, glyphMat, GLYPH_POOL, 3);


const iconGeo = new PlaneGeometry(1, 1);
this._ownGeos.push(iconGeo);
this._iIconUV = tagRange(new InstancedBufferAttribute(new Float32Array(N * 4), 4).setUsage(DynamicDrawUsage));
this._iIconColor = tagRange(new InstancedBufferAttribute(new Float32Array(N * 3), 3).setUsage(DynamicDrawUsage));
iconGeo.setAttribute('iUv', this._iIconUV);
iconGeo.setAttribute('iColor', this._iIconColor);
const iconMat = makeQuadMaterial(tex && tex.icons ? tex.icons : null, 'iUv', true);
this._ownMats.push(iconMat);
this.icons = this._makeInstanced(iconGeo, iconMat, N, 3);
this._iconUVOk = !!(tex && typeof tex.iconUV === 'function');

const scene = render && render.scene ? render.scene : null;
this._scene = scene;
if (scene) { scene.add(this.frames); scene.add(this.glows); scene.add(this.panels); scene.add(this.glyphs); scene.add(this.icons); }
}

_makeInstanced(geometry, material, capacity, renderOrder) {
const mesh = new InstancedMesh(geometry, material, capacity);
tagRange(mesh.instanceMatrix.setUsage(DynamicDrawUsage));
mesh.count = 0;
mesh.visible = false;
mesh.frustumCulled = false;
mesh.castShadow = false;
mesh.receiveShadow = false;
mesh.matrixAutoUpdate = false;
mesh.renderOrder = renderOrder;
mesh.name = 'gates';
return mesh;
}


_fallbackFrameGeo() {
const f = GATE_RULES.frame;
const left = new BoxGeometry(f.postW, f.postH, f.postW).translate(-(f.barW / 2 - f.postW / 2), f.postH / 2, 0);
const right = new BoxGeometry(f.postW, f.postH, f.postW).translate(f.barW / 2 - f.postW / 2, f.postH / 2, 0);
const bar = new BoxGeometry(f.barW, f.postW, f.postW).translate(0, f.postH + f.postW / 2, 0);
const merged = mergeGeometries([left, right, bar], false);
if (merged) { left.dispose(); right.dispose(); bar.dispose(); return merged; }
right.dispose(); bar.dispose();
return left;
}




_gateId(slot) { return ((this._generation[slot] << 12) | slot) >>> 0; }
_eventId(slot) { return ((this._evGen[slot] << 12) | slot) >>> 0; }


_gateSlot(id) {
if (id !== null && typeof id === 'object') id = id.id;
if (typeof id !== 'number' || id < 0) return -1;
const slot = id & 0xFFF;
if (slot >= GATE_POOL || !this._live[slot]) return -1;
if ((id >>> 12) !== this._generation[slot]) return -1;
return slot;
}



_stepNeed(g) {
if (this._op[g] === OP_MULT || this._op[g] === OP_WALL) {
const bm = this._baseMult[g] > 0 ? this._baseMult[g] : 1;
return Math.max(1, Math.round(this._stepCost[g] * this._mult[g] / bm));
}
const last = GATE_RULES.div.ladder.length - 1;
const k = this._stepCost[g] > 0 ? this._stepCost[g] : 1;
return this._divStage[g] >= last ? k * GATE_RULES.div.flipStepMult : k;
}


_stepNeedTo(g) {
if (this._op[g] === OP_MULT || this._op[g] === OP_WALL) {
const bm = this._baseMult[g] > 0 ? this._baseMult[g] : 1;
NEED[0] = Math.max(1, Math.round(this._stepCost[g] * this._mult[g] / bm));
return;
}
const k = this._stepCost[g] > 0 ? this._stepCost[g] : 1;
NEED[0] = this._divStage[g] >= GATE_RULES.div.ladder.length - 1 ? k * GATE_RULES.div.flipStepMult : k;
}


_displayValue(g) {
const op = this._op[g];
if (op === OP_PLUS || op === OP_MINUS || op === OP_SPRINT || op === OP_MAX) return intValueAt(this._valueF, g);
if (op === OP_MULT || op === OP_WALL) return this._mult[g];
if (op === OP_DIV) return this._flipped[g] ? this._mult[g] : GATE_RULES.div.ladder[this._divStage[g]];
return 0;
}


_typeIdx(g) {
const op = this._op[g];
if (op === OP_MAX) return T_ZERO;
if (op === OP_ITEM) return T_ITEM;
if (op === OP_SPRINT) return T_SPRINT;
if (op === OP_WALL) return T_WALL;
if (op === OP_PLUS) return T_PLUS;
if (op === OP_MULT) return T_MULT;
if (op === OP_MINUS) {
if (!this._flipped[g]) return T_MINUS;
return intValueAt(this._valueF, g) <= 0 ? T_ZERO : T_PLUS;
}
if (this._flipped[g]) return T_MULT;
return GATE_RULES.div.ladder[this._divStage[g]] <= 1 ? T_ZERO : T_DIV;
}


_updateTint(g) {
const ty = this._typeIdx(g);
if (ty === this._curType[g]) return;
this._rampFromType[g] = this._curType[g];
this._curType[g] = ty;
this._rampStart[g] = this.ctx.time ? this.ctx.time.elapsed : 0;
}





_currentRGB(g) {
const u = TU[0];
const tint = this._tintRGB;
const cur = this._curType[g] * 3;
const zero = T_ZERO * 3;


const second = u > 0.5 ? 1 : 0;
const a = u <= 0 ? cur : (second === 1 ? zero : this._rampFromType[g] * 3);
const b = u <= 0 ? cur : (second === 1 ? cur : zero);
const k = u * 2 - second;
RGB_OUT[0] = tint[a] + (tint[b] - tint[a]) * k;
RGB_OUT[1] = tint[a + 1] + (tint[b + 1] - tint[a + 1]) * k;
RGB_OUT[2] = tint[a + 2] + (tint[b + 2] - tint[a + 2]) * k;
return RGB_OUT;
}


_syncView(g) {
const v = this._views[g];
v.id = this._gateId(g);
v.op = OP_STR[this._op[g]];
v.value = this._displayValue(g);
v.base = this._base[g];
v.mult = this._op[g] === OP_MULT || (this._op[g] === OP_DIV && this._flipped[g]) ? this._mult[g] : 1;
v.x = this._x[g];
v.z = this._z[g];
v.lane = this._lane[g];
v.layout = LAYOUT_STR[this._layout[g]];
v.state = STATE_STR[this._state[g]];
v.maxed = this._maxed[g] === 1;
v.flipped = this._flipped[g] === 1;
v.item = this._item[g];
v.hintOnHit = this._hintOnHit[g];
v.hintOnPass = this._hintOnPass[g];
v.hintIfOtherBetter = this._hintIfOtherBetter[g];
return v;
}





laneCenters(layout) {
const t = this._laneCenters[layout];
return t || this._laneCenters.pair;
}








pulseEvent(eventId, seconds) {
if (!this._inited) return false;
const id = eventId !== null && typeof eventId === 'object' ? eventId.eventId : eventId;
if (typeof id !== 'number' || !(id >= 0)) return false;
const e = id & 0xFFF;
if (e >= EVENT_POOL || !this._evLive[e] || (id >>> 12) !== this._evGen[e] || this._evResolved[e] || this._evDecorative[e]) return false;
const time = this.ctx.time;
const now = time && typeof time.theatre === 'number' ? time.theatre : 0;
this._evAttnUntil[e] = Number.isFinite(seconds) && seconds > 0 ? now + seconds * 1000 : 0;
return true;
}






get activeEvent() {
let best = -1, bestZ = -Infinity;
for (let i = 0; i < this._evLiveCount; i++) {
const e = this._evLiveSlots[i];
if (this._evResolved[e] || this._evDecorative[e]) continue;
const g0 = this._evGates[e * 3];
if (g0 < 0) continue;
const z = this._z[g0];
if (z > bestZ) { bestZ = z; best = e; }
}
if (best < 0) return null;
const n = this._evLaneCount[best];
const lanes = LANES_BY_COUNT[n];
ACTIVE_EVENT.id = this._eventId(best);
ACTIVE_EVENT.layout = LAYOUT_STR[this._evLayout[best]];
ACTIVE_EVENT.z = bestZ;
for (let l = 0; l < n; l++) lanes[l] = this._syncView(this._evGates[best * 3 + l]);
ACTIVE_EVENT.lanes = lanes;
return ACTIVE_EVENT;
}



liveEvents(out, max) {
let n = 0;
for (let i = 0; i < this._evLiveCount; i++) {
const e = this._evLiveSlots[i];
if (this._evResolved[e] || this._evDecorative[e]) continue;
const g0 = this._evGates[e * 3];
if (g0 < 0) continue;
const z = this._z[g0];
let j = n;
if (n < max) n++;
else if (!(max > 0) || out[max - 1].z >= z) continue;
else j = max - 1;
const row = LIVE_ROWS[i];
const lc = this._evLaneCount[e];
const lanes = row._byCount[lc];
for (let l = 0; l < lc; l++) lanes[l] = this._syncView(this._evGates[e * 3 + l]);
row.id = this._eventId(e); row.layout = LAYOUT_STR[this._evLayout[e]]; row.z = z; row.lanes = lanes;
for (; j > 0 && out[j - 1].z < z; j--) out[j] = out[j - 1];
out[j] = row;
}
return n;
}









hitTestSegment(x0, z0, x1, z1, out) {
SEG_IN[0] = x0; SEG_IN[1] = z0; SEG_IN[2] = x1; SEG_IN[3] = z1;
return this.hitTestSeg(SEG_IN, out);
}





hitTestSeg(seg, out) {
if (this._liveCount === 0) return false;
const x0 = seg[0], z0 = seg[1], x1 = seg[2], z1 = seg[3];
let bestT = Infinity, bestG = -1;
const dx = x1 - x0, dz = z1 - z0;
const hd = GATE_RULES.panel.depth * 0.5;
for (let i = 0; i < this._liveCount; i++) {
const g = this._liveSlots[i];
const st = this._state[g];
if (st !== ST_ARMED && st !== ST_LOCKED) continue;
if (this._decorative[g] || this._op[g] === OP_ITEM) continue;
const gz = this._z[g];
if (gz >= WORLD.gateStopZ) continue;
const hw = (this._laneWidths[this._layout[g]] - HIT_INSET_M) * 0.5;
const minX = this._x[g] - hw, maxX = this._x[g] + hw;
const minZ = gz - hd, maxZ = gz + hd;

let t0 = 0, t1 = 1;
if (dx > -EPS && dx < EPS) {
if (x0 < minX || x0 > maxX) continue;
} else {
const inv = 1 / dx;
let ta = (minX - x0) * inv, tb = (maxX - x0) * inv;
if (ta > tb) { const s = ta; ta = tb; tb = s; }
if (ta > t0) t0 = ta;
if (tb < t1) t1 = tb;
if (t0 > t1) continue;
}
if (dz > -EPS && dz < EPS) {
if (z0 < minZ || z0 > maxZ) continue;
} else {
const inv = 1 / dz;
let ta = (minZ - z0) * inv, tb = (maxZ - z0) * inv;
if (ta > tb) { const s = ta; ta = tb; tb = s; }
if (ta > t0) t0 = ta;
if (tb < t1) t1 = tb;
if (t0 > t1) continue;
}
if (t0 < bestT) { bestT = t0; bestG = g; }
}
if (bestG < 0) return false;
out.gate = this._syncView(bestG);
out.t = bestT;
out.x = x0 + dx * bestT;
out.y = FIRE.bullet.y;
out.z = z0 + dz * bestT;
return true;
}









spawnEvent(ev) {
const lanes = ev && ev.lanes;
const laneCount = lanes ? lanes.length : 0;
const layoutIdx = ev && ev.layout === 'single' ? 0 : (ev && ev.layout === 'triple' ? 2 : 1);
if (laneCount < 1 || laneCount > 3 || this._evLiveCount >= EVENT_POOL || this._liveCount + laneCount > GATE_POOL) {
this._drop('gates');
return -1;
}
let e = -1;
for (let i = 0; i < EVENT_POOL; i++) if (!this._evLive[i]) { e = i; break; }
if (e < 0) { this._drop('gates'); return -1; }
const z = ev.z !== undefined && ev.z !== null ? ev.z : WORLD.spawnZ;
const decorative = ev.decorative === true;
const centers = this._laneTables[layoutIdx];
const rngFx = this.ctx.rngFx, hd = this.ctx.hard;

this._evLive[e] = 1;
this._evLayout[e] = layoutIdx;
this._evLaneCount[e] = laneCount;
this._evResolved[e] = 0;
this._evDecal[e] = -1;
this._evDecalLane[e] = -1;
this._evDecalType[e] = -1;
this._evLockedLane[e] = -1;
this._evDecorative[e] = decorative ? 1 : 0;
this._evAttnUntil[e] = 0;
this._evLivePos[e] = this._evLiveCount;
this._evLiveSlots[this._evLiveCount++] = e;

for (let l = 0; l < laneCount; l++) {
const lane = lanes[l];
let g = -1;
for (let i = 0; i < GATE_POOL; i++) if (!this._live[i]) { g = i; break; }

this._live[g] = 1;
this._livePos[g] = this._liveCount;
this._liveSlots[this._liveCount++] = g;
this._evGates[e * 3 + l] = g;

const opStr = lane.op;
const op = opStr === '+' ? OP_PLUS : opStr === '-' ? OP_MINUS : opStr === 'x' ? OP_MULT : opStr === '/' ? OP_DIV
: opStr === 'sprint' ? OP_SPRINT : opStr === 'wall' ? OP_WALL : opStr === 'max' ? OP_MAX : OP_ITEM;
const raw = lane.value !== undefined && lane.value !== null ? +lane.value : 0;
const value = Math.abs(Math.round(raw));
this._op[g] = op;
this._base[g] = value;
this._state[g] = ST_FAR;
this._x[g] = centers[l < centers.length ? l : centers.length - 1];
this._z[g] = z;
this._lane[g] = l;
this._layout[g] = layoutIdx;
this._eventSlot[g] = e;
this._item[g] = op === OP_ITEM ? (lane.item || null) : null;
this._maxed[g] = 0;
this._flipped[g] = 0;
this._hits[g] = 0;
this._intake[g] = INTAKE_CAP;
this._popTime[g] = FAR_PAST;
this._flashTime[g] = FAR_PAST;
this._recentHits[g] = 0;
this._wAcc[g] = 0;
this._rate[g] = 0;
this._stepTime[g] = FAR_PAST;
this._flipTime[g] = FAR_PAST;
this._maxTime[g] = FAR_PAST;
this._armTime[g] = FAR_PAST;
this._rampStart[g] = FAR_PAST;
this._decorative[g] = decorative ? 1 : 0;
this._maxCoinAcc[g] = 0;
this._maxCoinPaid[g] = 0;
this._glowPhase[g] = rngFx ? rngFx.range(0, Math.PI * 2) : 0;
this._hintOnHit[g] = lane.hintOnHit || null;
this._hintOnPass[g] = lane.hintOnPass || null;
this._hintIfOtherBetter[g] = lane.hintIfOtherBetter || null;
this._textDirty[g] = 1;
this._textFade[g] = 1;
this._hasIcon[g] = 0;



if (op === OP_PLUS || op === OP_MAX) {
this._valueF[g] = value;
this._cap[g] = lane.cap > 0 ? lane.cap : Math.max(GATE_RULES.plus.capMin, GATE_RULES.plus.capMult * value);
if (op === OP_PLUS && hd && hd.fill > 1) this._cap[g] = Math.min(this._cap[g], Math.max(GATE_RULES.plus.capMin, Math.round(hd.fill * value)));
this._flipCap[g] = 0; this._stepCost[g] = 0; this._mult[g] = 1; this._baseMult[g] = 1; this._divStage[g] = 0;
} else if (op === OP_MINUS) {
this._valueF[g] = -value;
this._flipCap[g] = lane.flipCap > 0 ? lane.flipCap : value;
this._cap[g] = this._flipCap[g]; this._stepCost[g] = 0; this._mult[g] = 1; this._baseMult[g] = 1; this._divStage[g] = 0;
} else if (op === OP_MULT) {
const m = value >= 1 ? value : GATE_RULES.mult.base;
this._mult[g] = m; this._baseMult[g] = m; this._base[g] = m;
this._cap[g] = lane.cap > 0 ? lane.cap : GATE_RULES.mult.cap;
this._stepCost[g] = lane.step > 0 ? lane.step : GATE_RULES.mult.stepMin * m;
if (hd && hd.step > 1) this._stepCost[g] = Math.round(this._stepCost[g] * hd.step);
this._valueF[g] = m; this._flipCap[g] = 0; this._divStage[g] = 0;
} else if (op === OP_DIV) {
const ladder = GATE_RULES.div.ladder;
let stage = 0;
for (let s = 0; s < ladder.length; s++) if (ladder[s] === value) { stage = s; break; }
this._divStage[g] = stage;
this._base[g] = ladder[stage];
this._mult[g] = 1; this._baseMult[g] = 1;
this._cap[g] = lane.cap > 0 ? lane.cap : GATE_RULES.div.flipTo;
this._stepCost[g] = lane.step > 0 ? lane.step : GATE_RULES.div.stepMin;
this._valueF[g] = ladder[stage]; this._flipCap[g] = 0;
} else if (op === OP_SPRINT) {

this._valueF[g] = value; this._cap[g] = lane.cap > value ? lane.cap : 2 * value; this._stepCost[g] = lane.step > 0 ? lane.step : 10;
this._flipCap[g] = 0; this._mult[g] = 1; this._baseMult[g] = 1; this._divStage[g] = 0;
} else if (op === OP_WALL) {

const m = value >= 1 ? value : 1;
this._mult[g] = m; this._baseMult[g] = m; this._base[g] = m; this._cap[g] = lane.cap > m ? lane.cap : m + 1;
this._stepCost[g] = lane.step > 0 ? lane.step : 20; this._valueF[g] = m; this._flipCap[g] = 0; this._divStage[g] = 0;
} else {
this._valueF[g] = 0; this._cap[g] = 0; this._flipCap[g] = 0; this._stepCost[g] = 0; this._mult[g] = 1; this._baseMult[g] = 1; this._divStage[g] = 0;
}

this._curType[g] = this._typeIdx(g);
this._rampFromType[g] = this._curType[g];
}

const eventId = this._eventId(e);
if (!decorative) {
const ctx = this.ctx;
const events = ctx.events;

if (ev.hint && ctx.level && typeof ctx.level.showHint === 'function') ctx.level.showHint(ev.hint);
if (events) {
P_EVENT.eventId = eventId; P_EVENT.layout = LAYOUT_STR[layoutIdx]; P_EVENT.z = z; P_EVENT.hint = ev.hint || null;
events.emit('gate:event', P_EVENT);
for (let l = 0; l < laneCount; l++) {
P_SPAWN.gate = this._syncView(this._evGates[e * 3 + l]); P_SPAWN.eventId = eventId; P_SPAWN.laneIndex = l; P_SPAWN.laneCount = laneCount;
events.emit('gate:spawn', P_SPAWN);
}
}
}
return eventId;
}

_drop(name) {
const d = this.ctx.debug;
if (d && d.dropped) d.dropped[name] = (d.dropped[name] | 0) + 1;
}











applyHit(gateId, weight, x, y, z) {
const g = this._gateSlot(gateId);
if (g < 0) return;
const st = this._state[g];
if (st !== ST_ARMED && st !== ST_LOCKED) return;
if (this._z[g] >= WORLD.gateStopZ) return;
if (this._decorative[g] || this._op[g] === OP_ITEM) return;
if (!(weight > 0)) return;
const now = this.ctx.time ? this.ctx.time.elapsed : 0;


const w = Math.min(weight, this._intake[g]);
if (w <= EPS) {

this._popTime[g] = now;
this._recentHits[g] += 1;
if (now - this._flashTime[g] >= GATE_RULES.fx.flashRetrigger) this._flashTime[g] = now;
return;
}
this._intake[g] -= w;
this._wAcc[g] += w;

const prev = this._displayValue(g);
const op = this._op[g];
const coinPerHit = GATE_RULES.plus.coinPerHit;
let maxedNow = false, flippedNow = false, steps = 0;

if (op === OP_PLUS || op === OP_SPRINT || op === OP_MAX) {
if (this._maxed[g]) {
this._maxCoinAcc[g] += w * coinPerHit;
} else {
this._valueF[g] += op === OP_SPRINT ? w / this._stepCost[g] : w;
const cap = this._cap[g];
if (this._valueF[g] >= cap - EPS) {
if (op !== OP_MAX) {
this._maxCoinAcc[g] += (this._valueF[g] - cap) * coinPerHit;
maxedNow = true;
}
this._valueF[g] = cap;
}
}
} else if (op === OP_MINUS) {


this._valueF[g] += w;
if (!this._flipped[g] && this._valueF[g] >= -EPS) {
if (this._valueF[g] < 0) this._valueF[g] = 0;
flippedNow = true;
}
const cap = this._flipCap[g];
if ((this._flipped[g] || flippedNow) && this._valueF[g] > cap) this._valueF[g] = cap;
} else if (op === OP_MULT || op === OP_WALL) {
if (this._mult[g] < this._cap[g]) {
this._hits[g] += w;
let need = this._stepNeed(g);
while (this._hits[g] >= need - EPS && this._mult[g] < this._cap[g]) {
this._hits[g] -= need;
this._mult[g] += 1;
steps++;
need = this._stepNeed(g);
}
if (this._mult[g] >= this._cap[g]) { this._hits[g] = 0; if (op === OP_WALL && !this._maxed[g]) maxedNow = true; }
}
} else if (op === OP_DIV) {
if (!this._flipped[g]) {
const last = GATE_RULES.div.ladder.length - 1;
this._hits[g] += w;
for (;;) {
const need = this._stepNeed(g);
if (this._hits[g] < need - EPS) break;
this._hits[g] -= need;
if (this._divStage[g] < last) {
this._divStage[g] += 1;
steps++;
} else {
this._mult[g] = this._cap[g] > 0 ? this._cap[g] : GATE_RULES.div.flipTo;
this._hits[g] = 0;
flippedNow = true;
break;
}
}
}
}

if (flippedNow) { this._flipped[g] = 1; this._flipTime[g] = now; }
if (maxedNow) { this._maxed[g] = 1; this._maxTime[g] = now; }
if (steps > 0) this._stepTime[g] = now;
this._popTime[g] = now;
this._recentHits[g] += 1;


if (now - this._flashTime[g] >= GATE_RULES.fx.flashRetrigger) this._flashTime[g] = now;
this._updateTint(g);

const value = this._displayValue(g);
if (value !== prev || flippedNow || maxedNow || steps > 0) this._textDirty[g] = 1;

const events = this.ctx.events;
if (!events) return;
const view = this._syncView(g);
P_HIT.gate = view; P_HIT.value = value; P_HIT.prev = prev; P_HIT.weight = w; P_HIT.x = x; P_HIT.y = y; P_HIT.z = z;
events.emit('gate:hit', P_HIT);
if (steps > 0) {


P_STEP.gate = view;
P_STEP.mult = op === OP_MULT || op === OP_WALL ? this._mult[g] : GATE_RULES.div.ladder[this._divStage[g]];
events.emit('gate:step', P_STEP);
}
if (flippedNow) { P_GATE.gate = view; events.emit('gate:flip', P_GATE); }
if (maxedNow) { P_GATE.gate = view; events.emit('gate:max', P_GATE); }

if (this._maxCoinAcc[g] >= 1 - EPS && this._maxCoinPaid[g] < GATE_RULES.plus.maxCoins) {
let pay = Math.floor(this._maxCoinAcc[g] + EPS);
const room = GATE_RULES.plus.maxCoins - this._maxCoinPaid[g];
if (pay > room) pay = room;
this._maxCoinAcc[g] -= pay;
this._maxCoinPaid[g] += pay;
if (pay > 0) {
P_COIN.amount = pay; P_COIN.x = x; P_COIN.y = y; P_COIN.z = z; P_COIN.source = 'max';
events.emit('coin:pickup', P_COIN);
}
}
}




step(dt) {
const ctx = this.ctx;
const world = ctx.world;
const roadSpeed = world ? world.roadSpeed : 0;
const dz = roadSpeed * dt;
const despawnZ = world && world.despawnZ > 0 ? world.despawnZ : WORLD.despawnZ;
const squad = ctx.squad || null;




const input = ctx.input || null;
SQX[0] = input ? input.targetX : (squad ? squad.x : (world ? world.squadX : 0));
const fx = this._fx || (this._fx = ctx.fx || null);
const events = ctx.events;
const now = ctx.time ? ctx.time.elapsed : 0;
const refill = GATE_RULES.intakePerSec * dt;
const hitDecay = Math.exp(-dt / INTAKE_WINDOW_S);

const rateK = dt > 0 ? 1 - Math.exp(-dt / REACH_TAU_S) : 0;
const invDt = dt > 0 ? 1 / dt : 0;


for (let i = 0; i < this._liveCount; i++) {
const g = this._liveSlots[i];
this._z[g] += dz;
const b = this._intake[g] + refill;
this._intake[g] = b > INTAKE_CAP ? INTAKE_CAP : b;
this._recentHits[g] *= hitDecay;
this._rate[g] += (this._wAcc[g] * invDt - this._rate[g]) * rateK;
this._wAcc[g] = 0;
}


for (let i = this._evLiveCount - 1; i >= 0; i--) {
const e = this._evLiveSlots[i];
const n = this._evLaneCount[e];
const g0 = this._evGates[e * 3];
const z = this._z[g0];
const centers = this._laneTables[this._evLayout[e]];

if (z > despawnZ) { this._freeEvent(e); continue; }

if (this._evDecorative[e]) {


if (z >= 0 && this._state[g0] === ST_FAR) for (let l = 0; l < n; l++) this._state[this._evGates[e * 3 + l]] = ST_MISSED;
if (z >= (world ? world.squadDepth : 0) + SINK_PAD + SINK_FREE_Y / SINK_RATE) this._freeEvent(e);
continue;
}
if (this._evResolved[e]) continue;


if (this._state[g0] === ST_FAR && z >= WORLD.gateArmZ) {
for (let l = 0; l < n; l++) { const g = this._evGates[e * 3 + l]; this._state[g] = ST_ARMED; this._armTime[g] = now; }
}


if (z >= WORLD.laneDecalZ && fx) {
const lane = this._evLockedLane[e] >= 0 ? this._evLockedLane[e] : this._nearestLane(centers, n);
const type = this._typeIdx(this._evGates[e * 3 + lane]);
if (this._evDecal[e] < 0 || lane !== this._evDecalLane[e] || type !== this._evDecalType[e]) {
this._removeEventDecal(e);
this._createEventDecal(e, lane, centers[lane], z);
} else if (typeof fx.moveDecal === 'function') {
fx.moveDecal(this._evDecal[e], centers[lane], z);
}
}


if (this._state[g0] === ST_ARMED && z >= WORLD.gateCommitZ) {
const lane = this._nearestLane(centers, n);
this._evLockedLane[e] = lane;
for (let l = 0; l < n; l++) this._state[this._evGates[e * 3 + l]] = ST_LOCKED;
if (squad && typeof squad.lockLane === 'function') squad.lockLane(centers[lane]);
if (events) {
P_COMMIT.gate = this._syncView(this._evGates[e * 3 + lane]); P_COMMIT.lane = lane;
events.emit('gate:commit', P_COMMIT);
}
}



if (z >= 0) {
if (this._squadGone()) this._resolveMissAll(e);
else this._resolvePass(e, this._evLockedLane[e] >= 0 ? this._evLockedLane[e] : this._nearestLane(centers, n));
}
}
}


_squadGone() {
const ctx = this.ctx;
const squad = ctx.squad;
if (squad && squad.count === 0) return true;
const level = ctx.level;
return !!(level && level.phase === 'lost');
}





_resolveMissAll(e) {
const n = this._evLaneCount[e];
const events = this.ctx.events;
for (let l = 0; l < n; l++) this._state[this._evGates[e * 3 + l]] = ST_MISSED;
if (events) {
for (let l = 0; l < n; l++) {
P_GATE.gate = this._syncView(this._evGates[e * 3 + l]);
events.emit('gate:miss', P_GATE);
}
}
const squad = this.ctx.squad;
if (squad && typeof squad.lockLane === 'function') squad.lockLane(null);
this._removeEventDecal(e);
this._evResolved[e] = 1;
this._evLockedLane[e] = -1;
this._evAttnUntil[e] = 0;
}


_nearestLane(centers, n) {
const x = SQX[0];
let best = 0, bestD = Infinity;
for (let l = 0; l < n; l++) {
const d = Math.abs(centers[l] - x);
if (d < bestD) { bestD = d; best = l; }
}
return best;
}

_createEventDecal(e, lane, laneX, z) {
const fx = this._fx;
if (!fx || typeof fx.decal !== 'function') return;
const g = this._evGates[e * 3 + lane];
const type = this._typeIdx(g);

const id = fx.decal('lane', laneX, z, this._laneWidths[this._evLayout[e]], Infinity, this._tintHex[type]);
this._evDecal[e] = typeof id === 'number' && id >= 0 ? id : -1;
this._evDecalLane[e] = lane;
this._evDecalType[e] = type;
}

_removeEventDecal(e) {
if (this._evDecal[e] >= 0) {
const fx = this._fx;
if (fx && typeof fx.removeDecal === 'function') fx.removeDecal(this._evDecal[e]);
}
this._evDecal[e] = -1;
this._evDecalLane[e] = -1;
this._evDecalType[e] = -1;
}


_effectiveOp(g) {
const op = this._op[g];
if (op === OP_MINUS) return this._flipped[g] ? OP_PLUS : OP_MINUS;
if (op === OP_DIV) return this._flipped[g] ? OP_MULT : OP_DIV;
return op;
}


_effectiveValue(g) {
const op = this._op[g];
if (op === OP_PLUS || op === OP_MINUS || op === OP_SPRINT || op === OP_MAX) return Math.abs(intValueAt(this._valueF, g));
if (op === OP_MULT || op === OP_WALL) return this._mult[g];
if (op === OP_DIV) return this._flipped[g] ? this._mult[g] : GATE_RULES.div.ladder[this._divStage[g]];
return 0;
}


_wouldBe(g, C) {
const op = this._effectiveOp(g), v = this._effectiveValue(g);
let r = C;
if (op === OP_PLUS) r = C + v;
else if (op === OP_MINUS) r = C - v;
else if (op === OP_MULT) r = C * v;
else if (op === OP_DIV) r = v > 0 ? Math.ceil(C / v) : C;
else if (op === OP_MAX) r = Math.min(C, v);
if (r < 1) r = 1;
if (r > SQUAD.countCap) r = SQUAD.countCap;
return r;
}


_passOpStr(g) {
const op = this._op[g];
if (op === OP_ITEM || op === OP_SPRINT || op === OP_WALL) return OP_STR[op];
if (op === OP_DIV) return '/';
return OP_STR[this._effectiveOp(g)];
}

_resolvePass(e, lane) {
const ctx = this.ctx;
const events = ctx.events;
const squad = ctx.squad || null;
const n = this._evLaneCount[e];
const g = this._evGates[e * 3 + lane];
const x = this._x[g], z = this._z[g];
const panelY = GATE_RULES.panel.bottom + GATE_RULES.panel.h * 0.5;
let before = squad ? squad.count : 0, after = before;
const op = this._op[g];

if (op === OP_ITEM) {
if (ctx.pickups && typeof ctx.pickups.grantItem === 'function' && this._item[g]) ctx.pickups.grantItem(this._item[g], x, 0);
if (squad && typeof squad.setInvulnerable === 'function') squad.setInvulnerable(SQUAD.invulnOnPass);
} else if (op === OP_SPRINT || op === OP_WALL) {
if (squad && typeof squad.setInvulnerable === 'function') squad.setInvulnerable(SQUAD.invulnOnPass);
} else if (squad && typeof squad.applyGate === 'function') {
const r = squad.applyGate(OP_STR[this._effectiveOp(g)], this._effectiveValue(g), x, z);
if (r) { before = r.before; after = r.after; }
}
this._state[g] = ST_PASSED;


let other = null;
if (n > 1) {
let bestG = -1, bestWould = -Infinity;
for (let l = 0; l < n; l++) {
if (l === lane) continue;
const og = this._evGates[e * 3 + l];
const wb = this._wouldBe(og, before);
if (wb > bestWould) { bestWould = wb; bestG = og; }
}
if (bestG >= 0) {
P_OTHER.op = this._passOpStr(bestG);
P_OTHER.value = this._op[bestG] === OP_ITEM ? 0 : this._effectiveValue(bestG);
P_OTHER.wouldBe = bestWould;
other = P_OTHER;
}
}
for (let l = 0; l < n; l++) if (l !== lane) this._state[this._evGates[e * 3 + l]] = ST_MISSED;

if (events) {
P_PASS.gate = this._syncView(g);
P_PASS.op = this._passOpStr(g);
P_PASS.value = op === OP_ITEM ? 0 : this._effectiveValue(g);
P_PASS.before = before; P_PASS.after = after; P_PASS.x = x; P_PASS.z = z; P_PASS.other = other;
events.emit('gate:pass', P_PASS);
P_COIN.amount = this._maxed[g] ? GATE_RULES.coins.max : GATE_RULES.coins.pass;
P_COIN.x = x; P_COIN.y = panelY; P_COIN.z = z; P_COIN.source = 'gate';
events.emit('coin:pickup', P_COIN);
for (let l = 0; l < n; l++) {
if (l === lane) continue;
P_GATE.gate = this._syncView(this._evGates[e * 3 + l]);
events.emit('gate:miss', P_GATE);
}
}

if (squad && typeof squad.lockLane === 'function') squad.lockLane(null);
this._removeEventDecal(e);
this._evResolved[e] = 1;
this._evLockedLane[e] = -1;
this._evAttnUntil[e] = 0;
}

_freeGate(g) {
this._live[g] = 0;
this._generation[g] = (this._generation[g] + 1) & 0xFFFFF;
if (this._generation[g] === 0) this._generation[g] = 1;
this._item[g] = null;
this._hintOnHit[g] = null; this._hintOnPass[g] = null; this._hintIfOtherBetter[g] = null;
const pos = this._livePos[g];
const last = this._liveCount - 1;
if (pos >= 0) {
if (pos !== last) {
const moved = this._liveSlots[last];
this._liveSlots[pos] = moved;
this._livePos[moved] = pos;
}
this._liveCount = last;
}
this._livePos[g] = -1;
}

_freeEvent(e) {
const n = this._evLaneCount[e];
if (!this._evResolved[e] && !this._evDecorative[e] && this._evLockedLane[e] >= 0) {

const squad = this.ctx.squad;
if (squad && typeof squad.lockLane === 'function') squad.lockLane(null);
}
this._removeEventDecal(e);
for (let l = 0; l < n; l++) {
const g = this._evGates[e * 3 + l];
if (g >= 0 && this._live[g]) this._freeGate(g);
this._evGates[e * 3 + l] = -1;
}
this._evLive[e] = 0;
this._evLockedLane[e] = -1;
this._evAttnUntil[e] = 0;
this._evGen[e] = (this._evGen[e] + 1) & 0xFFFFF;
if (this._evGen[e] === 0) this._evGen[e] = 1;
const pos = this._evLivePos[e];
const last = this._evLiveCount - 1;
if (pos >= 0) {
if (pos !== last) {
const moved = this._evLiveSlots[last];
this._evLiveSlots[pos] = moved;
this._evLivePos[moved] = pos;
}
this._evLiveCount = last;
}
this._evLivePos[e] = -1;
}









_rebuildText(g) {
const base = g * GLYPHS_PER_GATE_MAX;
const idx = this._glyphIdx;
const op = this._op[g];
let n = 0;
this._hasIcon[g] = 0; this._hasBadge[g] = 0; this._hasOp[g] = 0; this._textDx[g] = 0; this._iconDx[g] = 0;

if (op === OP_SPRINT || op === OP_WALL) {

if (this._iconUVOk) {
try {
this.ctx.render.textures.iconUV(op === OP_SPRINT ? 'sprint' : 'planks', UV_OUT);
if (UV_OUT.u1 > UV_OUT.u0) {
this._iconUV[g * 4] = UV_OUT.u0; this._iconUV[g * 4 + 1] = UV_OUT.v0; this._iconUV[g * 4 + 2] = UV_OUT.u1; this._iconUV[g * 4 + 3] = UV_OUT.v1;
this._hasIcon[g] = 1;
}
} catch (_) { this._hasIcon[g] = 0; }
}
let d = this._displayValue(g);
if (d > 99) d = 99;
const nd = d >= 10 ? 2 : 1;
for (let k = nd - 1; k >= 0; k--) { idx[base + k] = d % 10; d = (d / 10) | 0; }
n = nd;
this._textCount[g] = n;
let digitH = GATE_RULES.glyph.h3 * this._glyphScale, iconW = this._hasIcon[g] ? digitH * SPECIAL_ICON : 0, w = 0;
for (let k = 0; k < n; k++) w += this._glyphAdv[idx[base + k]] * digitH;
const maxW = GATE_RULES.panel.w * (this._layout[g] === 2 ? GATE_RULES.panel.wTriple / GATE_RULES.panel.w : 1) * TEXT_FIT;
if (w + iconW > maxW && w + iconW > 0) { const sc = maxW / (w + iconW); digitH *= sc; iconW *= sc; w *= sc; }
this._digitH[g] = digitH; this._opH[g] = digitH; this._textW[g] = w;
this._iconDx[g] = -(w + iconW) * 0.5 + iconW * 0.5; this._textDx[g] = iconW * 0.5;
if (this._maxed[g]) { idx[base + n++] = G_M; idx[base + n++] = G_A; idx[base + n++] = G_X; this._hasBadge[g] = 1; }
} else if (op === OP_ITEM) {

const item = this._item[g];
if (this._iconUVOk && item) {
try {
this.ctx.render.textures.iconUV(item, UV_OUT);
if (UV_OUT.u1 > UV_OUT.u0) {
this._iconUV[g * 4] = UV_OUT.u0; this._iconUV[g * 4 + 1] = UV_OUT.v0;
this._iconUV[g * 4 + 2] = UV_OUT.u1; this._iconUV[g * 4 + 3] = UV_OUT.v1;
this._hasIcon[g] = 1;
}
} catch (_) { this._hasIcon[g] = 0; }
}
this._textCount[g] = 0;
this._digitH[g] = 0; this._opH[g] = 0; this._textW[g] = 0;
} else {
const v = this._displayValue(g);


let opG = -1;
if (op === OP_PLUS) opG = G_PLUS;
else if (op === OP_MINUS) opG = !this._flipped[g] ? G_MINUS : (v > 0 ? G_PLUS : -1);
else if (op === OP_MULT) opG = G_TIMES;
else if (op !== OP_MAX) opG = this._flipped[g] || v <= 1 ? G_TIMES : G_DIV;
if (opG >= 0) { idx[base + n++] = opG; this._hasOp[g] = 1; }

let d = v < 0 ? -v : v;
if (d > SQUAD.countCap) d = SQUAD.countCap;
const nd = d >= 1000 ? 4 : d >= 100 ? 3 : d >= 10 ? 2 : 1;
for (let k = nd - 1; k >= 0; k--) { idx[base + n + k] = d % 10; d = (d / 10) | 0; }
n += nd;
this._textCount[g] = n;
let digitH = (nd <= 3 || op === OP_MAX ? GATE_RULES.glyph.h3 : GATE_RULES.glyph.h4) * this._glyphScale;


let opH = (opG === G_TIMES || opG === G_DIV ? GATE_RULES.glyph.opMultDiv : GATE_RULES.glyph.icon) * this._glyphScale;
let w = 0;
for (let k = 0; k < n; k++) w += this._glyphAdv[idx[base + k]] * (k === 0 && this._hasOp[g] ? opH : digitH);

const maxW = GATE_RULES.panel.w * (this._layout[g] === 2 ? GATE_RULES.panel.wTriple / GATE_RULES.panel.w : 1) * (op === OP_MAX ? 1 : TEXT_FIT);
if (w > maxW && w > 0) { const s = maxW / w; digitH *= s; opH *= s; w = maxW; }
this._digitH[g] = digitH; this._opH[g] = opH; this._textW[g] = w;
if (this._maxed[g]) { idx[base + n++] = G_M; idx[base + n++] = G_A; idx[base + n++] = G_X; this._hasBadge[g] = 1; }
}
this._glyphCountOf[g] = n;
this._textDirty[g] = 0;
}











render(alpha) {
const ctx = this.ctx;
const t = ctx.time ? ctx.time.elapsed : 0;
const roadSpeed = ctx.world ? ctx.world.roadSpeed : 0;
const exDz = roadSpeed * alpha * WORLD.step;
const sinkZ0 = (ctx.world ? ctx.world.squadDepth : 0) + SINK_PAD;
const params = ctx.quality ? ctx.quality.params : null;
const glowGain = params && params.bloom === 'off' ? GLOW_GAIN_LOW : GLOW_GAIN_BLOOM;
const fogNear = WORLD.fog.near, fogFar = params && params.fogFar > fogNear ? params.fogFar : WORLD.fog.far;
const invFogSpan = 1 / (fogFar - fogNear);
const panelW = GATE_RULES.panel.w, panelH = GATE_RULES.panel.h;
const panelY = GATE_RULES.panel.bottom + panelH * 0.5;
const recolor = GATE_RULES.minus.recolor;


const badgeY = GATE_RULES.panel.bottom + panelH + GATE_RULES.glyph.badgeLift;
const pillH = GATE_RULES.glyph.pill, pillY = badgeY - GATE_RULES.glyph.badgeLift + GATE_RULES.glyph.pillLift;
const sxTripleM1 = GATE_RULES.panel.wTriple / panelW - 1;
const hitFlashDur = GATE_RULES.panel.hitFlash, emissiveFlash = GATE_RULES.fx.emissiveFlash;
const flipDur = GATE_RULES.minus.flipFlash, flipPeakM1 = FLIP_FLASH_PEAK - 1;
const punchTime = GATE_RULES.fx.stepPunchTime, punchM1 = GATE_RULES.mult.punch - 1;
const popTime = GATE_RULES.glyph.popTime, popAmp = GATE_RULES.glyph.pop, stepPopM1 = GATE_RULES.fx.stepGlyphPop - 1;
const badgeTime = GATE_RULES.fx.maxBadge.time, badgeFromM1 = GATE_RULES.fx.maxBadge.scaleFrom - 1;
const armedM = ARMED_EMISSIVE - FAR_EMISSIVE, glowLitM = 1 - GLOW_FAR_FRAC;
const glyphEm = PALETTE.glyph.emissive;
const maxRGB = this._maxRGB, glyphRGB = this._glyphRGB;
const gr = glyphRGB[0] * glyphEm, gg = glyphRGB[1] * glyphEm, gb = glyphRGB[2] * glyphEm;
const mr = maxRGB[0] * glyphEm, mg = maxRGB[1] * glyphEm, mb = maxRGB[2] * glyphEm;
const idx = this._glyphIdx, uvs = this._glyphUV, advs = this._glyphAdv, aspects = this._glyphAspect;
const pulseW = Math.PI * 2 * GLOW_PULSE_HZ;

const theatreNow = ctx.time && typeof ctx.time.theatre === 'number' ? ctx.time.theatre : 0;
const attnWave = ATTN_GAIN * (0.5 + 0.5 * Math.sin(t * ATTN_W));

const invRoad = 1 / Math.max(roadSpeed, 0.1);

const fm = this.frames.instanceMatrix.array, pm = this.panels.instanceMatrix.array, gm = this.glows.instanceMatrix.array;
const qm = this.glyphs.instanceMatrix.array, im = this.icons.instanceMatrix.array;
const iFrame = this._iFrame.array, iPanel = this._iPanel.array, iScale = this._iScale.array;
const glowCol = this.glows.instanceColor.array;
const panelCol = this._panelFallbackColor ? this._panelFallbackColor.array : null;
const iGlyph = this._iGlyph.array, iColor = this._iColor.array;
const iIconUV = this._iIconUV.array, iIconCol = this._iIconColor.array;
let nF = 0, nP = 0, nQ = 0, nI = 0;



let fadeStep = t - this._fadeT;
this._fadeT = t;
fadeStep = fadeStep > 0 && fadeStep < 0.1 ? fadeStep / LABEL_YIELD_S : 0;
let labOk = false, lsx = 0, lsy = 0, lhw = 0, lhh = 0;
let crx = 0, cry = 0, crz = 0, cux = 0, cuy = 0, cuz = 0, cfx = 0, cfy = 0, cfz = 0, cpx = 0, cpy = 0, cpz = 0;
const lab = ctx.fx ? ctx.fx.label : null;
const st = ctx.state ? ctx.state.current : '';
if (fadeStep > 0 && lab && lab.hasPos && lab.width > 0 && (st === 'playing' || st === 'paused')) {
const cam = this._camera();
if (cam) {
const e = cam.matrixWorld.elements;
crx = e[0]; cry = e[1]; crz = e[2]; cux = e[4]; cuy = e[5]; cuz = e[6]; cfx = -e[8]; cfy = -e[9]; cfz = -e[10];
cpx = e[12]; cpy = e[13]; cpz = e[14];
const dx = lab.x - cpx, dy = lab.y - cpy, dz = lab.z - cpz;
const d = dx * cfx + dy * cfy + dz * cfz;
if (d > EPS) {
lsx = (dx * crx + dy * cry + dz * crz) / d;
lsy = (dx * cux + dy * cuy + dz * cuz) / d;
lhw = lab.width * 0.5 / d;
lhh = lab.plateH * 0.5 / d;
labOk = true;
}
}
}

let pillLeft = 0;
for (let i = 0; i < this._liveCount; i++) { const g = this._liveSlots[i]; if (this._op[g] === OP_MAX && this._state[g] !== ST_PASSED) pillLeft += 3; }
for (let i = 0; i < this._liveCount; i++) {
const g = this._liveSlots[i];
const x = this._x[g];
const zr = this._z[g] + exDz;
const sx = 1 + sxTripleM1 * (this._layout[g] === 2 ? 1 : 0);
const state = this._state[g];
const op = this._op[g];

const litI = state === ST_ARMED || state === ST_LOCKED || (this._decorative[g] === 1 && zr >= WORLD.gateArmZ) ? 1 : 0;

const sy = this._decorative[g] === 1 && zr > sinkZ0 ? (sinkZ0 - zr) * SINK_RATE : 0;
const passed = state === ST_PASSED;
const maxed = this._maxed[g] === 1;
if (this._textDirty[g]) this._rebuildText(g);
const wide = op === OP_MAX && this._textCount[g] > 3;


const ru = (t - this._rampStart[g]) / recolor;
const u = ru * (ru > 0 && ru < 1 ? 1 : 0);
const cur = this._curType[g];




const hitU = (t - this._flashTime[g]) / hitFlashDur;
const hitIn = hitU >= 0 && hitU < 1 ? 1 : 0;
const hitFlash = Math.min(HIT_FLASH_CAP, emissiveFlash * hitIn * (1 - hitU) / (1 + this._recentHits[g] / FLASH_ATTEN_HITS));


const flipAge = t - this._flipTime[g];
const flipFlash = (flipAge >= 0 && flipAge < flipDur ? 1 : 0) * (1 + flipPeakM1 * (1 - flipAge / flipDur));
const flash = Math.max(flipFlash, hitFlash);

const attn = attnWave * (this._evAttnUntil[this._eventSlot[g]] > theatreNow ? 1 : 0);


MA[0] = x; MA[1] = sy; MA[2] = zr; MA[3] = sx; MA[4] = 1; MA[5] = 1;
setMat(fm, nF);
const fo = nF * 4;
iFrame[fo] = cur;
iFrame[fo + 1] = u;
iFrame[fo + 2] = maxed ? 1 : wide ? -1 : 0;
iFrame[fo + 3] = FAR_EMISSIVE + armedM * litI + hitFlash + flipFlash + attn;


TU[0] = u;
const rgb = maxed ? maxRGB : this._currentRGB(g);
const fogFade = Math.min(1, Math.max(0, (fogFar - (CAMERA_Z - zr)) * invFogSpan));
const gain = (passed ? 0 : 1) * glowGain * (GLOW_FAR_FRAC + glowLitM * litI) * fogFade
* (1 + GLOW_PULSE_AMP * Math.sin(t * pulseW + this._glowPhase[g]) + flash * 0.5 + attn * 0.5);
MA[0] = x; MA[1] = panelY + sy; MA[2] = zr + Z_GLOW; MA[3] = panelW * sx * GLOW_SCALE; MA[4] = panelH * GLOW_SCALE; MA[5] = 1;
setMat(gm, nF);
const go = nF * 3;
glowCol[go] = rgb[0] * gain; glowCol[go + 1] = rgb[1] * gain; glowCol[go + 2] = rgb[2] * gain;
nF++;

if (passed) continue;


const su = (t - this._stepTime[g]) / punchTime;
const sq = 1 - su;
const stepK = sq * sq * (su >= 0 && su < 1 ? 1 : 0);
const punch = 1 + punchM1 * stepK;
MA[0] = x; MA[1] = panelY + sy; MA[2] = zr; MA[3] = sx * punch; MA[4] = punch; MA[5] = 1;
setMat(pm, nP);
const po = nP * 4;
const tintIdx = u > 0 && u < 0.5 ? T_ZERO : cur;

const from = this._rampFromType[g];
const curNeg = cur === T_MINUS || cur === T_DIV ? 1 : 0;
const fromNeg = u > 0 && (from === T_MINUS || from === T_DIV) ? 1 : 0;
const stripe = Math.max(curNeg, fromNeg * Math.max(0, 1 - u * 2));




const isMD = op === OP_MULT || op === OP_DIV || op === OP_WALL ? 1 : 0;
const isPlus = op === OP_PLUS || op === OP_SPRINT || op === OP_MAX ? 1 : 0;
const isMinus = op === OP_MINUS ? 1 : 0;
const divTop = op === OP_DIV && this._divStage[g] >= DIV_LAST && (DIV_TOP_FINAL || this._cap[g] <= 1) ? 1 : 0;
const full = ((op === OP_MULT || op === OP_WALL) && this._mult[g] >= this._cap[g]) || (op === OP_DIV && this._flipped[g] === 1) || divTop === 1 ? 1 : 0;
if (isMD === 1) this._stepNeedTo(g); else NEED[0] = 1;
const vF = this._valueF[g], hits = this._hits[g];
const baseV = this._base[g];
const mdRing = Math.min(1, Math.max(full, hits / NEED[0]));
const plusRing = maxed ? 1 : Math.min(1, Math.max(0, (vF - baseV) / Math.max(1, this._cap[g] - baseV)));
const minusRing = Math.min(1, Math.max(0, 1 + vF / Math.max(1, baseV)));
const closeK = isMD === 1 && su >= 0 && su < RING_CLOSE ? 1 : 0;
const ring = Math.max(closeK, isMD * mdRing + isPlus * plusRing + isMinus * minusRing);



const shot = (state === ST_ARMED || state === ST_LOCKED) && this._rate[g] > REACH_MIN_RATE && full === 0 ? 1 : 0;
const add = shot * Math.min(this._rate[g], INTAKE_PER_SEC) * Math.max(0, (WORLD.gateStopZ - zr) * invRoad);
const divBelow = op === OP_DIV && this._divStage[g] < DIV_LAST ? 1 : 0;
const divGoal = divBelow * (DIV_LAST - this._divStage[g]) * Math.max(1, this._stepCost[g]) + (1 - divBelow) * NEED[0];
const reachI = shot * (
isMinus * (this._flipped[g] === 0 && vF + add >= -EPS ? 1 : 0)
+ isPlus * (vF + add >= this._cap[g] - EPS ? 1 : 0)
+ (op === OP_MULT || op === OP_WALL ? 1 : 0) * (hits + add >= NEED[0] - EPS ? 1 : 0)
+ (op === OP_DIV && this._flipped[g] === 0 ? 1 : 0) * (hits + add >= divGoal - EPS ? 1 : 0));
const pillN = op === OP_MAX ? 3 : 0;
iPanel[po] = tintIdx + (maxed || wide ? MAX_FLAG : 0) + (pillN > 0 ? PILL_FLAG : 0);
iPanel[po + 1] = stripe;
iPanel[po + 2] = flash;
iPanel[po + 3] = ring + (reachI > 0 ? REACH_FLAG : 0);
iScale[nP] = sx;
if (panelCol) {
const co = nP * 3;
const k = 1 + flash;
panelCol[co] = rgb[0] * k; panelCol[co + 1] = rgb[1] * k; panelCol[co + 2] = rgb[2] * k;
}
nP++;


let n = this._glyphCountOf[g];
const textCount = this._textCount[g];
pillLeft -= pillN;
const room = GLYPH_POOL - pillLeft - pillN;
if (nQ + n > room) {
if (nQ + textCount <= room) n = textCount;
else { n = 0; this._drop('gateGlyphs'); }
}
if (n > 0) {
const base = g * GLYPHS_PER_GATE_MAX;
const digitH = this._digitH[g], opDH = this._opH[g] - digitH;
const hasOp = this._hasOp[g];
const popU = (t - this._popTime[g]) / popTime;

const pop = Math.max(1 + popAmp * (1 - popU) * (popU >= 0 && popU < 1 ? 1 : 0), 1 + stepPopM1 * stepK);
PEN[0] = x + this._textDx[g] - this._textW[g] * 0.5;
const zq = zr + Z_GLYPH;





let tf = this._textFade[g];
if (fadeStep > 0) {
let under = false;
if (labOk && this._decorative[g] === 0) {
const ev = this._eventSlot[g];
const locked = this._evLockedLane[ev];
const passLane = locked >= 0 ? locked : this._nearestLane(this._laneTables[this._evLayout[ev]], this._evLaneCount[ev]);
if (this._lane[g] === passLane || this._z[g] >= WORLD.gateCommitZ) {
const dx = x - cpx, dy = panelY - cpy, dz = zq - cpz;
const d = dx * cfx + dy * cfy + dz * cfz;
if (d > EPS) {
const gx = (dx * crx + dy * cry + dz * crz) / d, gy = (dx * cux + dy * cuy + dz * cuz) / d;
const hh = (opDH > 0 ? digitH + opDH : digitH) * 0.5 / d, hw = this._textW[g] * 0.5 / d;
under = Math.abs(gx - lsx) < (hw + lhw) * LABEL_YIELD_MARGIN && Math.abs(gy - lsy) < (hh + lhh) * LABEL_YIELD_MARGIN;
}
}
}
tf += under ? -fadeStep : fadeStep;
tf = tf < 0 ? 0 : (tf > 1 ? 1 : tf);
this._textFade[g] = tf;
}


const tk = tf * tf * tf;
const tr = gr * tk, tg = gg * tk, tb = gb * tk;
for (let k = 0; k < textCount; k++) {
const gi = idx[base + k];
const h = digitH + opDH * (k === 0 ? hasOp : 0);
const adv = advs[gi] * h;
const pen = PEN[0];
MA[0] = pen + adv * 0.5; MA[1] = panelY + sy; MA[2] = zq; MA[3] = aspects[gi] * h * pop; MA[4] = h * pop; MA[5] = 1;
setMat(qm, nQ);
PEN[0] = pen + adv;
const uo = gi * 4, qo = nQ * 4, co = nQ * 3;
iGlyph[qo] = uvs[uo]; iGlyph[qo + 1] = uvs[uo + 1]; iGlyph[qo + 2] = uvs[uo + 2]; iGlyph[qo + 3] = uvs[uo + 3];
iColor[co] = tr; iColor[co + 1] = tg; iColor[co + 2] = tb;
nQ++;
}
if (this._hasBadge[g] && textCount + 3 <= n) {



const bu = (t - this._maxTime[g]) / badgeTime;
const bq = 1 - bu;
const bh = GATE_RULES.glyph.icon * (1 + badgeFromM1 * bq * bq * bq * (bu >= 0 && bu < 1 ? 1 : 0));
const b0 = base + textCount;
PEN[0] = x - (advs[idx[b0]] + advs[idx[b0 + 1]] + advs[idx[b0 + 2]]) * bh * 0.5;
const zb = zr + Z_BADGE;
for (let m = 0; m < 3; m++) {
const gi = idx[b0 + m];
const adv = advs[gi] * bh;
const pen = PEN[0];
MA[0] = pen + adv * 0.5; MA[1] = badgeY + sy; MA[2] = zb; MA[3] = aspects[gi] * bh; MA[4] = bh; MA[5] = 1;
setMat(qm, nQ);
PEN[0] = pen + adv;
const uo = gi * 4, qo = nQ * 4, co = nQ * 3;
iGlyph[qo] = uvs[uo]; iGlyph[qo + 1] = uvs[uo + 1]; iGlyph[qo + 2] = uvs[uo + 2]; iGlyph[qo + 3] = uvs[uo + 3];
iColor[co] = mr; iColor[co + 1] = mg; iColor[co + 2] = mb;
nQ++;
}
}
}
if (pillN > 0) {
PEN[0] = x - (advs[G_M] + advs[G_A] + advs[G_X]) * pillH * 0.5;
for (let m = 0; m < 3; m++) {
const gi = G_M + m;
const adv = advs[gi] * pillH;
const pen = PEN[0];
MA[0] = pen + adv * 0.5; MA[1] = pillY + sy; MA[2] = zr + Z_BADGE; MA[3] = aspects[gi] * pillH; MA[4] = pillH; MA[5] = 1;
setMat(qm, nQ);
PEN[0] = pen + adv;
const uo = gi * 4, qo = nQ * 4, co = nQ * 3;
iGlyph[qo] = uvs[uo]; iGlyph[qo + 1] = uvs[uo + 1]; iGlyph[qo + 2] = uvs[uo + 2]; iGlyph[qo + 3] = uvs[uo + 3];
iColor[co] = gr; iColor[co + 1] = gg; iColor[co + 2] = gb;
nQ++;
}
}


if (this._hasIcon[g]) {
const spc = op === OP_SPRINT || op === OP_WALL ? 1 : 0;
const s = (1 - spc) * ICON_H * this._glyphScale * (1 + GLOW_PULSE_AMP * 0.5 * Math.sin(t * pulseW * 2 + this._glowPhase[g])) + spc * this._digitH[g] * SPECIAL_ICON;
const zi = zr + Z_GLYPH;



let tfI = this._textFade[g];
if (fadeStep > 0) {
let underI = false;
if (labOk && this._decorative[g] === 0) {
const evI = this._eventSlot[g];
const lockedI = this._evLockedLane[evI];
const passI = lockedI >= 0 ? lockedI : this._nearestLane(this._laneTables[this._evLayout[evI]], this._evLaneCount[evI]);
if (this._lane[g] === passI || this._z[g] >= WORLD.gateCommitZ) {
const dx = x - cpx, dy = panelY - cpy, dz = zi - cpz;
const d = dx * cfx + dy * cfy + dz * cfz;
if (d > EPS) {
const gx = (dx * crx + dy * cry + dz * crz) / d, gy = (dx * cux + dy * cuy + dz * cuz) / d;
const hi = s * 0.5 / d;
underI = Math.abs(gx - lsx) < (hi + lhw) * LABEL_YIELD_MARGIN && Math.abs(gy - lsy) < (hi + lhh) * LABEL_YIELD_MARGIN;
}
}
}
tfI += underI ? -fadeStep : fadeStep;
tfI = tfI < 0 ? 0 : (tfI > 1 ? 1 : tfI);
this._textFade[g] = tfI;
}
MA[0] = x + this._iconDx[g]; MA[1] = panelY + sy; MA[2] = zi; MA[3] = s; MA[4] = s; MA[5] = 1;
setMat(im, nI);
const uo = g * 4, qo = nI * 4, co = nI * 3;
iIconUV[qo] = this._iconUV[uo]; iIconUV[qo + 1] = this._iconUV[uo + 1]; iIconUV[qo + 2] = this._iconUV[uo + 2]; iIconUV[qo + 3] = this._iconUV[uo + 3];
iIconCol[co] = tfI; iIconCol[co + 1] = tfI; iIconCol[co + 2] = tfI;
nI++;
}
}


this._commit(this.frames, nF);
this._commit(this.glows, nF);
if (nF > 0) {
markUpdate(this._iFrame, nF * 4);
markUpdate(this.glows.instanceColor, nF * 3);
}
this._commit(this.panels, nP);
if (nP > 0) {
markUpdate(this._iPanel, nP * 4);
markUpdate(this._iScale, nP);
if (panelCol) markUpdate(this._panelFallbackColor, nP * 3);
}
this._commit(this.glyphs, nQ);
if (nQ > 0) {
markUpdate(this._iGlyph, nQ * 4);
markUpdate(this._iColor, nQ * 3);
}
this._commit(this.icons, nI);
if (nI > 0) {
markUpdate(this._iIconUV, nI * 4);
markUpdate(this._iIconColor, nI * 3);
}
}

_commit(mesh, count) {
mesh.count = count;
mesh.visible = count > 0;
if (count > 0) markUpdate(mesh.instanceMatrix, count * 16);
}


_camera() {
let cam = this._cam;
if (cam === null) {
const r = this.ctx.render;
cam = r && r.camera ? r.camera : null;
this._cam = cam;
}
return cam;
}





reset() {
if (!this._inited) return;
this._fx = this.ctx.fx || null;
this._glyphScale = 1;
for (let i = this._evLiveCount - 1; i >= 0; i--) this._freeEvent(this._evLiveSlots[i]);
this._evLiveCount = 0;
for (let g = 0; g < GATE_POOL; g++) {
if (this._live[g]) this._freeGate(g);
this._livePos[g] = -1; this._state[g] = ST_FAR; this._item[g] = null;
}
this._liveCount = 0;
for (let e = 0; e < EVENT_POOL; e++) {
this._evLive[e] = 0; this._evLivePos[e] = -1; this._evDecal[e] = -1; this._evDecalLane[e] = -1;
this._evDecalType[e] = -1; this._evLockedLane[e] = -1; this._evResolved[e] = 0; this._evAttnUntil[e] = 0;
this._evGates[e * 3] = -1; this._evGates[e * 3 + 1] = -1; this._evGates[e * 3 + 2] = -1;
}
const squad = this.ctx.squad;
if (squad && typeof squad.lockLane === 'function') squad.lockLane(null);
this.frames.count = 0; this.frames.visible = false;
this.panels.count = 0; this.panels.visible = false;
this.glows.count = 0; this.glows.visible = false;
this.glyphs.count = 0; this.glyphs.visible = false;
this.icons.count = 0; this.icons.visible = false;
}


setGlyphScale(s) {
const v = s > 0 ? s : 1;
if (v === this._glyphScale) return;
this._glyphScale = v;
for (let i = 0; i < this._liveCount; i++) this._textDirty[this._liveSlots[i]] = 1;
}


dispose() {
if (!this._inited) return;
this.reset();
const scene = this._scene;
const meshes = [this.frames, this.glows, this.panels, this.glyphs, this.icons];
for (let i = 0; i < meshes.length; i++) {
const m = meshes[i];
if (!m) continue;
if (scene) scene.remove(m);
m.dispose();
}
for (let i = 0; i < this._ownGeos.length; i++) this._ownGeos[i].dispose();
for (let i = 0; i < this._ownMats.length; i++) this._ownMats[i].dispose();
this._ownGeos.length = 0;
this._ownMats.length = 0;
this._scene = null;
this._fx = null;
this._inited = false;
}
}
