// js/fxmaterials.js — GATE RUSH: the two fx ShaderMaterials (GPU particles, instanced ground decals).
//
// Owner: the fx engineer (render split, lead decision). js/materials.js (MaterialLibrary) delegates
// `particle(variant)` → makeParticleMaterial(ctx, variant) and `decal()` → makeDecalMaterial(ctx) and caches
// the results; js/fx.js is the only writer of the per-instance attributes documented below. Nothing in this
// file touches document / window / navigator, and nothing runs at import time except building the GLSL
// strings and the frozen colour table.
//
// Contract: docs/ARCHITECTURE.md §6.3 (MaterialLibrary.particle / decal), §6.12 (Fx ownership), §9.1 / §9.2
// (meshes, per-instance data), §9.4 (HDR / tone mapping: additive fx colours are linear HDR and bloom on
// High / Medium; on Low they are toneMapped:false so they clip to white like every other HDR material),
// §14 (rules). Colours come from data.js PALETTE (sRGB hex → linear through THREE.Color).
//
// ---------------------------------------------------------------------------------------------------
// PARTICLES — makeParticleMaterial(ctx, 'add' | 'norm')   (aliases: 'additive' / 'normal'; default 'add')
//   Geometry: PlaneGeometry(1, 1) (position.xy ∈ ±0.5, uv) on an InstancedMesh at the identity transform;
//   the instance matrices are ignored (all positions are world-space attributes).
//   Per-instance attributes (InstancedBufferAttribute, written ONCE per spawned particle by fx.emit):
//     p0    vec3  spawn position (m, world)
//     v0    vec3  initial velocity (m/s) — subject to the kind's linear drag
//     pLife vec4  (birth = uTime seconds at spawn, may lie ahead: born later; life s, size m, colorIdx into FX_COLORS, or
//                 PACKED_COLOR + a hex colour)
//     pKind vec4  (kind 0..13, gravity m/s² along +y (negative = falls), seed 0..1, carry m/s along +z)
//                 `carry` is the road scroll the particle rides with (NOT damped by drag), so debris left on
//                 the road keeps moving with the road while its own velocity dies out.
//   1.8.0, thrown things (grThrown): goo, chip and helmet fly without drag, so the shader knows when they reach the road; from there
//   on (and only there) they travel with `carry`. Goo in flight is a drop stretched along its path, on the road a small flat uneven
//   splat; each blob is two quads, its dark edge (kind 1 + GOO_EDGE) and its body, and a burst writes all edges before all bodies, so
//   blobs that touch share one outline. Chips and helmets tumble, hop once and lie still. lens = a blob on the lens: p0.xy = where on
//   the screen (−1..1), v0.y = how far its drips run (1 = half the screen's height), size = its radius (1 = half the shorter side of the screen).
//   Vertex shader: t = uTime − birth; u = t / life; t < 0 or u ≥ 1 → the quad is collapsed outside the clip
//   volume (no fragments). Position p = p0 + v0·(1 − e^(−k·t))/k + (0, ½·g·t², carry·t) (k = per-kind drag),
//   ground kinds clamp y ≥ 4 cm, confetti flutters. Camera-facing billboard in view space (modelViewMatrix
//   basis): sparks / gold are stretched along their projected velocity, shards / confetti / smoke / dust /
//   flame / muzzle rotate by seed, everything else is a round sprite. Size and alpha over life and the HDR
//   brightness curve are per kind (table in PARTICLE_VERT).
//   Fragment: soft disc from textures.particle (alpha), noisy puff from textures.smoke (smoke, dust, flame),
//   soft square (shard, confetti), four-point star (coinSparkle); colour = uColors[colorIdx] × brightness;
//   linear fog (additive: fades to black, normal: mixes to the fog colour).
//   Kinds (PARTICLE_KIND): 0 spark, 1 goo, 2 muzzle, 3 smoke, 4 gold, 5 shard, 6 confetti, 7 dust, 8 flame,
//   9 splash, 10 coinSparkle, 11 chip, 12 helmet, 13 lens. The fx mesh split (ARCH §6.12): additive = spark / muzzle / gold /
//   flame / coinSparkle; normal = goo / smoke / splash / shard / dust / confetti (LDR paper, VIS-6) / chip / helmet / lens.
//
// DECALS — makeDecalMaterial(ctx)   (premultiplied: telegraphs add light, goo, cracks and scorches cover the road; depthWrite false, polygon
//   offset, fog)
//   Geometry: PlaneGeometry(1, 1) on an InstancedMesh; instance matrix = translation (x, 0, z) only.
//   Per-instance attributes:
//     iDecal  vec4  (kind 0 ring / 1 arc / 2 lane / 3 splat / 4 xband / 5 swipe / 6 goo / 7 wave / 8 crack / 9 scorch,
//                   progress 0..1, size m, colorIdx); size = DIAMETER, for lane / xband the stripe's WIDTH
//     iDecalB vec4  (fade 0..1 (fade-in / fade-out envelope written by fx), age s, seed 0..1, 1 = the dark edge of goo: fx writes the
//                   edges of all puddles before their bodies, so puddles that touch are one)
//   Shapes (all procedural, one program): ring = telegraph / gauge (pulsing outline, radial fill growing with
//   progress, clockwise angular gauge from the far point); arc = spit landing marker (rotating dashed circle whose
//   every other dash is the hazard orange-red PALETTE.fx.hazard, faint disc filling with progress, a diagonal x —
//   round 7: it read as a heal pad with an upright +); lane = lane highlight stripe from DECAL_LANE_Z[0] to
//   DECAL_LANE_Z[1] metres along +z from the origin (toward the squad) with bright rails and chevrons flowing
//   toward the squad; splat = irregular blob seeded by `seed`, fading as progress → 1; xband = hazard-striped
//   band (width = size) from DECAL_BAND_Z[0] to DECAL_BAND_Z[1] around the origin, pulsing; swipe (round 7) = the
//   brute's frontal crescent toward +z (JUICE.telegraph: inner edge, half-angle; outer edge = the quad), bright
//   rim, fill sweeping outward with progress, claw arcs flowing toward the squad, strobe at progress 1.
//   1.8.0, cosmetic and opaque: goo = a puddle of slime (uneven lobes and loose drops, dark thick edge, wet glints; no rim, no glow:
//   nobody may take it for acid), wave = a ring of goo running outwards with progress until it tears, crack = broken asphalt, scorch = the
//   mark of a rocket (it had a mesh of its own as long as this material could not darken the road).
//   fx.js draws this material in two meshes (round 7): `fx.decals` depth-tested (lane highlight, splats, the
//   shield gauge, the stomp ring) and `fx.decalsTop`, a clone with depthTest off for the telegraphs that sit on
//   the formation (slam ring, charge stripe, car band, acid marks, brute swipe), so a big squad never hides them —
//   same shaders, same program.
// ---------------------------------------------------------------------------------------------------
import { ShaderMaterial, Color, AdditiveBlending, NormalBlending, DoubleSide } from 'three';
import { WORLD, PALETTE, JUICE, RENDER } from './data.js';

// ---------------------------------------------------------------------------------------------------
// Shared FX colour table (index = colorIdx attribute of particles AND decals). Order is part of the
// contract with fx.js (and mirrors the table render.js used before the split).
// ---------------------------------------------------------------------------------------------------
export const FX_COLORS = Object.freeze([
  PALETTE.fx.spark, PALETTE.fx.muzzle, PALETTE.fx.gold, PALETTE.fx.blue, PALETTE.fx.acid, PALETTE.fx.armor,       // 0–5
  PALETTE.fx.flame, PALETTE.fx.smoke, PALETTE.fx.dust, PALETTE.fx.white, PALETTE.fx.laser, PALETTE.fx.rail,       // 6–11
  PALETTE.fx.rocket, PALETTE.fx.splash, PALETTE.goo.blob,                                                         // 12–14
  PALETTE.fx.confetti[0], PALETTE.fx.confetti[1], PALETTE.fx.confetti[2], PALETTE.fx.confetti[3], PALETTE.fx.confetti[4], PALETTE.fx.confetti[5],   // 15–20
  PALETTE.flash.red, PALETTE.gate.plus.tint, PALETTE.gate.mult.tint, PALETTE.gate.minus.tint, PALETTE.gate.div.tint,   // 21–25
  PALETTE.gate.zero.tint, PALETTE.gate.item.tint, PALETTE.gate.max, PALETTE.boss.shield, PALETTE.ui.success, PALETTE.ui.danger,   // 26–31
  PALETTE.fx.brute, PALETTE.goo.dark, PALETTE.goo.splat, PALETTE.road.crack, PALETTE.soldier.helmet,                               // 32 (round 7), 33–36 (1.8.0)
]);
const NFX = FX_COLORS.length;   // 37

/** Named indices into FX_COLORS (fx.js uses these instead of literals). */
export const FX_COLOR = Object.freeze({
  spark: 0, muzzle: 1, gold: 2, blue: 3, acid: 4, armor: 5, flame: 6, smoke: 7, dust: 8, white: 9, laser: 10, rail: 11,
  rocket: 12, splash: 13, goo: 14, confetti0: 15, confettiCount: PALETTE.fx.confetti.length,
  red: 21, plus: 22, mult: 23, minus: 24, div: 25, zero: 26, item: 27, max: 28, shield: 29, success: 30, danger: 31,
  brute: 32, gooDark: 33, gooSplat: 34, crack: 35, helmet: 36,
});
/** A particle's colorIdx from here on is this + a hex colour of its own (a float holds 24 bits exactly). */
export const PACKED_COLOR = 64;

/**
 * Index of a hex colour in FX_COLORS: exact match first, else the nearest entry by RGB distance.
 * Not for hot loops (called once per burst / decal request).
 */
export function fxColorIndex(hex) {
  const h = hex >>> 0;
  for (let i = 0; i < NFX; i++) if (FX_COLORS[i] === h) return i;
  const r = (h >> 16) & 255, g = (h >> 8) & 255, b = h & 255;
  let best = 0, bestD = Infinity;
  for (let i = 0; i < NFX; i++) {
    const c = FX_COLORS[i];
    const dr = ((c >> 16) & 255) - r, dg = ((c >> 8) & 255) - g, db = (c & 255) - b;
    const d = dr * dr + dg * dg + db * db;
    if (d < bestD) { bestD = d; best = i; }
  }
  return best;
}

/** Particle kinds (pKind.x). */
export const PARTICLE_KIND = Object.freeze({
  spark: 0, goo: 1, muzzle: 2, smoke: 3, gold: 4, shard: 5, confetti: 6, dust: 7, flame: 8, splash: 9, coinSparkle: 10,
  chip: 11, helmet: 12, lens: 13,
});
/** Added to PARTICLE_KIND.goo for the quad that draws a blob's dark edge. */
export const GOO_EDGE = 0.25;
/** Additive (true) vs normal (false) mesh per kind index (ARCH §6.12 split; dust rides the normal mesh). */
// Confetti (6) rides the NORMAL mesh (VIS-6): 200 additive HDR flakes under the boss-death bloom pulse whited out
// the screen; as tone-mapped paper (bright ≤ 0.8 below) it reads as confetti and leaves the collapsing rig visible.
export const PARTICLE_ADDITIVE = Object.freeze([true, false, true, false, true, false, false, false, true, false, true, false, false, false]);
/** Decal kinds (iDecal.x). Round 7: 5 swipe = the brute's own frontal telegraph arc (JUICE.telegraph). 1.8.0: from 6 on cosmetic, they cover the road. */
export const DECAL_KIND = Object.freeze({ ring: 0, arc: 1, lane: 2, splat: 3, xband: 4, swipe: 5, goo: 6, wave: 7, crack: 8, scorch: 9 });

// Stripe extents along +z relative to the decal origin (m). Lane: from 2 m behind the gate to the squad
// region (|WORLD.laneDecalZ| + 4 m), so the stripe always reaches under the squad while the gate approaches
// from z = laneDecalZ; x-band (Juggernaut car): centred on the formation centre, longer toward the boss.
const DECAL_LANE_Z = [-2, -WORLD.laneDecalZ + 4];   // DATA-MISSING: JUICE.decals.laneZ (stripe extent behind / ahead of the origin, m)
const DECAL_BAND_Z = [-10, 6];                      // DATA-MISSING: JUICE.decals.bandZ (x-band extent around the origin, m)
const DECAL_Y = 0.03;                               // DATA-MISSING: JUICE.decals.y (lift above the road plane, m)
const ROAD_X = (WORLD.roadWidth / 2).toFixed(2), CURB_X = (WORLD.roadWidth / 2 + RENDER.env.layout.curb.w).toFixed(2);   // GLSL: the inner and the outer side of the curb stones (m)
const DECAL_GAIN = 1.5;                             // DATA-MISSING: JUICE.decals.hdrGain (additive HDR gain so telegraphs bloom)
// Round 7 (r7 brute look): the brute's swipe arc in unit-disc terms — inner edge (fraction of the outer radius = the quad's half
// size, JUICE.telegraph.bruteReachM) and half-angle (rad) around the +z direction (toward the squad)
const SWIPE_INNER = JUICE.telegraph.bruteInnerM / JUICE.telegraph.bruteReachM;
const SWIPE_HALF_RAD = JUICE.telegraph.bruteArcHalfDeg * Math.PI / 180;

// ---------------------------------------------------------------------------------------------------
// GLSL
// ---------------------------------------------------------------------------------------------------
const FOG_DECL = /* glsl */`
  uniform vec3 fogColor; uniform float fogNear; uniform float fogFar; uniform float fogDensity;
  float grFogFactor(float depth) {
    #ifdef FOG_EXP2
      return 1.0 - exp(-fogDensity * fogDensity * depth * depth);
    #else
      return smoothstep(fogNear, fogFar, depth);
    #endif
  }
`;

// The comments of the shaders stand above them: the packer strips comments, but what is inside a template is shipped as it is.
//
// PARTICLE_VERT. vP: thrown things: the place inside the shape along the screen's axes (its radius = 1), for light from one side; smoke and
//   dust: y = the height over the road (sizes). vS: goo: length of its tail (radii), −1 = flat on the road / chip: which face shows / helmet:
//   its tilt / lens: length of the drips; seed; goo: what the edge quad is wider (radii).
//   grColor: a single return: after an early one the shader compiler of Windows warns in the console.
//   grThrown: 13 lens: slaps on with a wobble, sags, its drips run down. tl = s until it reaches the road. 1 goo: the edge quad is ≈ 1.3 CSS px
//   of an upright phone wider on every side, so far blobs keep their outline too; on the road it dulls to the colour of the puddles and is
//   squeezed against the curb stones instead of lying across them; its tail is at first a string back to where it came from, then as long as
//   its speed makes it. 11, 12: one hop, then it lies still (helmets on their brim). The flat picture of a body is tested half a size
//   nearer, so the road does not cut it in two.
//   main: a dead particle goes outside the clip volume: zero fragments. 0 spark: hot streak, shrinks, HDR. 2 muzzle / blast flash: grows and
//   fades fast. 3 smoke: grows, slow turn, soft in / out. 4 gold: sparkling streaks that land; HDR capped at 1.2 (VIS-6): the 60-coin boss
//   fountain must sparkle, not glare under the death bloom pulse. 5 shard: tumbling flake. 6 confetti: fluttering LDR paper (VIS-6).
//   7 dust: ground puff. 8 flame: white-hot core → flame colour → dark ember. 9 splash: acid droplets that land. 10 coinSparkle: twinkling
//   star, capped like gold.
const PARTICLE_VERT = /* glsl */`
  attribute vec3 p0;
  attribute vec3 v0;
  attribute vec4 pLife;
  attribute vec4 pKind;
  uniform float uTime;
  uniform vec3 uColors[${NFX}];
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vKind;
  varying float vFogDepth;
  varying vec2 vP;
  varying vec3 vS;
  vec3 grColor(float w) {
    float h = w - ${PACKED_COLOR.toFixed(1)};
    vec3 c;
    if (w < ${PACKED_COLOR.toFixed(1)}) c = uColors[int(w + 0.5)];
    else c = pow(vec3(floor(h / 65536.0), floor(mod(h, 65536.0) / 256.0), mod(h, 256.0)) / 255.0, vec3(2.2));
    return c;
  }
  void grThrown(int k, float t, float u) {
    float seed = pKind.z, size = pLife.z, R = projectionMatrix[1][1];
    vColor = grColor(pLife.w);
    vFogDepth = 0.0;
    if (k == 13) {
      vec2 half1 = R > projectionMatrix[0][0] ? vec2(projectionMatrix[0][0] / R, 1.0) : vec2(1.0, R / projectionMatrix[0][0]);
      float s = size * (1.0 - 0.8 * exp(-30.0 * t)) * (1.0 + 0.16 * exp(-7.0 * t) * sin(t * 34.0)), fall = v0.y / half1.y * smoothstep(0.1, 1.0, u);
      vS = vec3(fall / s, seed, 0.0);
      vP = vec2(position.x * 2.6, mix(-1.3 - vS.x, 1.3, uv.y));
      vAlpha = 1.0 - smoothstep(0.7, 1.0, u);
      gl_Position = vec4(p0.xy + (vP * s - vec2(0.0, fall * 0.35)) * half1, -0.99, 1.0);
      return;
    }
    float G = -pKind.y, rest = k == 1 ? 0.05 : size * 0.3;
    float tl = (v0.y + sqrt(max(v0.y * v0.y + 2.0 * G * (p0.y - rest), 0.0))) / G;
    float ta = min(t, tl), tg = t - ta;
    vec3 p = p0 + v0 * ta;
    p.y = max(p.y - 0.5 * G * ta * ta, rest);
    p.z += pKind.w * tg;
    vAlpha = 1.0 - smoothstep(0.78, 1.0, u);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    if (k == 1) {
      float edge = fract(pKind.x) > 0.1 ? 0.05 * size + min(-mv.z * 0.0029 / R, 0.2 * size) : 0.0, rad = 0.5 * size + edge;
      vS = vec3(-1.0, seed, edge / rad);
      if (tg > 0.0) {
        vColor *= 1.0 - 0.5 * smoothstep(0.0, 0.3, tg);
        float s = size * (1.3 + 0.8 * (1.0 - exp(-12.0 * tg))) + 2.0 * edge;
        float side = p.x < 0.0 ? -1.0 : 1.0, x = side * (p.x + position.x * s), gap = edge > 0.0 ? 0.0 : 0.07;
        x = side * p.x < ${ROAD_X} ? min(x, ${ROAD_X} - gap) : max(x, ${CURB_X} + gap);
        mv = modelViewMatrix * vec4(side * x, p.y, p.z - position.y * s, 1.0);
        vP = position.xy * 2.0;
      } else {
        vec2 way = (modelViewMatrix * vec4(p - p0, 0.0)).xy, sv = (modelViewMatrix * vec4(v0.x, v0.y - G * t, v0.z, 0.0)).xy;
        float far = length(way), sl = length(sv), torn = smoothstep(0.08, 0.32, t);
        vec2 dir = mix(way / max(far, 0.001), sv / max(sl, 0.001), torn);
        dir = dot(dir, dir) > 0.01 ? normalize(dir) : vec2(0.0, 1.0);
        vS.x = min(far / rad, mix(6.0, min(sl * (0.05 + 0.12 * seed), 1.6), torn));
        vec2 q = vec2(position.x * 2.12, mix(-1.06 - vS.x, 1.06, uv.y)) * rad;
        q = dir * q.y + vec2(dir.y, -dir.x) * q.x;
        mv.xy += q;
        vP = q / rad;
      }
    } else {
      float vb = 0.36 * (G * tl - v0.y), th = 2.0 * vb / G, tb = min(tg, th);
      p += vec3(v0.x * 0.4 * tb, vb * tb - 0.5 * G * tb * tb, v0.z * 0.4 * tb);
      float left = tl - ta + 0.6 * (th - tb), a = (seed - 0.5) * 0.8 + left * (seed > 0.5 ? 9.0 : -9.0), ca = cos(a), sa = sin(a);
      float face = k == 12 ? 0.28 + 0.2 * sin(left * 8.0) : cos(1.0 + left * (10.0 + 9.0 * seed));
      vec2 q = position.xy * size * vec2(1.0, k == 12 ? 1.0 : face);
      q = vec2(q.x * ca - q.y * sa, q.x * sa + q.y * ca);
      mv = modelViewMatrix * vec4(p, 1.0);
      mv.xy += q;
      vP = q * 2.0 / size;
      vS = vec3(face, seed, 0.0);
    }
    vFogDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
    if (k != 1 || tg == 0.0) {
      vec4 near = projectionMatrix * vec4(0.0, 0.0, mv.z + size * 0.5, 1.0);
      gl_Position.z = near.z / near.w * gl_Position.w;
    }
  }
  void main() {
    vUv = uv;
    vKind = pKind.x;
    vP = vec2(0.0);
    vS = vec3(0.0);
    float life = pLife.y;
    float t = uTime - pLife.x;
    float u = life > 0.0 ? t / life : 2.0;
    if (t < 0.0 || u >= 1.0) {
      vColor = vec3(0.0); vAlpha = 0.0; vFogDepth = 0.0;
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }
    int k = int(pKind.x + 0.5);
    if (k == 1 || k > 10) { grThrown(k, t, u); return; }
    float seed = pKind.z;
    vec3 col = uColors[int(pLife.w + 0.5)];
    float drag = 0.0, sizeK = 1.0, alpha = 1.0, bright = 1.0, spinRate = 0.0;
    bool streak = false, spin = false, ground = false;
    if (k == 0) {
      drag = 2.2; streak = true; sizeK = 1.0 - 0.6 * u; alpha = 1.0 - smoothstep(0.55, 1.0, u); bright = 2.6 - 1.4 * u;
    } else if (k == 2) {
      spin = true; sizeK = 0.7 + 0.6 * u; alpha = (1.0 - u) * (1.0 - u); bright = 3.0;
    } else if (k == 3) {
      drag = 1.6; spin = true; spinRate = 0.6; sizeK = 1.0 + 1.8 * u; alpha = smoothstep(0.0, 0.12, u) * (1.0 - u) * 0.6;
    } else if (k == 4) {
      drag = 0.7; streak = true; ground = true; sizeK = 1.0 - 0.3 * u; alpha = 1.0 - smoothstep(0.7, 1.0, u);
      bright = (1.2 - 0.4 * u) * (0.7 + 0.3 * sin(uTime * 22.0 + seed * 40.0));
    } else if (k == 5) {
      drag = 0.4; spin = true; spinRate = 9.0; ground = true; alpha = 1.0 - smoothstep(0.7, 1.0, u); bright = 1.2;
    } else if (k == 6) {
      drag = 1.4; spin = true; spinRate = 7.0; alpha = 1.0 - smoothstep(0.82, 1.0, u); bright = 0.8;
    } else if (k == 7) {
      drag = 2.6; spin = true; spinRate = 0.4; sizeK = 1.0 + 1.5 * u; alpha = smoothstep(0.0, 0.1, u) * (1.0 - u) * 0.55;
    } else if (k == 8) {
      drag = 0.9; spin = true; spinRate = 2.0; sizeK = (0.6 + 1.2 * u) * (1.0 - 0.4 * u * u); alpha = pow(max(1.0 - u, 0.0), 1.4);
      col = mix(vec3(1.0, 0.92, 0.65), col, smoothstep(0.0, 0.45, u));
      col = mix(col, vec3(0.25, 0.08, 0.02), smoothstep(0.6, 1.0, u));
      bright = 2.8 - 2.0 * u;
    } else if (k == 9) {
      drag = 1.0; ground = true; sizeK = 1.0 - 0.25 * u; alpha = 1.0 - smoothstep(0.5, 1.0, u); bright = 1.3;
    } else {
      drag = 2.0; spin = true; spinRate = 3.0; sizeK = 0.6 + 0.6 * abs(sin(uTime * 16.0 + seed * 30.0));
      alpha = 1.0 - smoothstep(0.6, 1.0, u); bright = 1.2;
    }
    float tt = drag > 0.0 ? (1.0 - exp(-drag * t)) / drag : t;
    vec3 p = p0 + v0 * tt;
    p.y += 0.5 * pKind.y * t * t;
    p.z += pKind.w * t;
    if (k == 6) {
      p.x += sin(uTime * 6.0 + seed * 31.0) * 0.35 * u;
      p.z += cos(uTime * 4.7 + seed * 17.0) * 0.3 * u;
    }
    if (ground) p.y = max(p.y, 0.04);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec2 q = position.xy;
    if (streak) {
      vec3 vel = v0 * exp(-drag * t) + vec3(0.0, pKind.y * t, 0.0);
      vec2 sv = (modelViewMatrix * vec4(vel, 0.0)).xy;
      float sl = length(sv);
      vec2 dir = sl > 0.0001 ? sv / sl : vec2(0.0, 1.0);
      float st = 1.0 + min(sl * 0.07, 3.0);
      q = dir * (q.y * st) + vec2(-dir.y, dir.x) * q.x;
    } else if (spin) {
      float a = seed * 6.2831853 + t * spinRate * (seed > 0.5 ? 1.0 : -1.0);
      float c = cos(a), s = sin(a);
      if (k == 6) q.x *= 0.55;
      if (k == 5) q.y *= 0.7;
      q = vec2(q.x * c - q.y * s, q.x * s + q.y * c);
    }
    q *= pLife.z * sizeK;
    mv.xy += q;
    if (k == 3 || k == 7) vP.y = (p.y + dot(q, modelViewMatrix[1].xy)) / (pLife.z * sizeK);
    vColor = col * bright;
    vAlpha = alpha;
    vFogDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

// PARTICLE_FRAG. uMap = textures.particle (soft disc in alpha), uSmoke = textures.smoke (soft blob × noise in alpha), uHasMaps = which of the
//   two exist. grWet: light on slime: shaded at the lower right, bright at the upper left, one hard glint; q = the place on a ball of radius 1.
//   1 goo: on the road a small splat, never round; in flight a wobbling drop, its tail thins to a string. 11 chip: a plate with cut corners,
//   two faces, a dark edge. 12 helmet: a dome on a wider, lighter brim, seen from above at the tilt vS.x. 13 lens: an uneven blob, three
//   drips that run down at their own pace, a glossy rim at the upper left. 3, 7: they fade towards the road, which would cut the card off
//   in a straight line (seen in the bosses' low entrance shot).
const PARTICLE_FRAG = /* glsl */`
  uniform sampler2D uMap;
  uniform sampler2D uSmoke;
  uniform vec2 uHasMaps;
  ${FOG_DECL}
  varying vec2 vUv;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vKind;
  varying float vFogDepth;
  varying vec2 vP;
  varying vec3 vS;
  float grDisc(vec2 uv) { float d = length(uv - 0.5) * 2.0; return 1.0 - smoothstep(0.3, 1.0, d); }
  float grSmin(float a, float b, float w) { float h = clamp(0.5 + 0.5 * (b - a) / w, 0.0, 1.0); return mix(b, a, h) - w * h * (1.0 - h); }
  vec3 grWet(vec3 c, vec2 q) {
    q /= max(1.0, length(q));
    float l = dot(q, vec2(-0.55, 0.8));
    c = mix(c * 0.5, c, smoothstep(-0.9, 0.0, l));
    c += vec3(0.16, 0.2, 0.03) * smoothstep(0.15, 0.95, l);
    float g = length((q - vec2(-0.34, 0.44)) * vec2(1.0, 1.35)), w = fwidth(g);
    return mix(c, vec3(0.8, 0.9, 0.55), 1.0 - smoothstep(0.19 - w, 0.19 + w, g));
  }
  void main() {
    if (vAlpha <= 0.002) discard;
    int k = int(vKind + 0.5);
    float texA;
    vec3 col = vColor;
    if (k == 1) {
      float d, s = vS.y * 6.2831853;
      if (vS.x < 0.0) {
        vec2 c = (vUv - 0.5) * 2.12;
        float g = atan(c.x, c.y);
        d = length(c) / (0.5 + 0.26 * abs(sin(g * 1.5 + s)) + 0.24 * abs(sin(g * 2.5 + s * 3.1)));
      } else {
        vec2 c = vec2((vUv.x - 0.5) * 2.12, mix(-1.06 - vS.x, 1.06, vUv.y));
        float y = clamp(-c.y / (0.9 + vS.x), 0.0, 1.0);
        d = length(c) / (0.95 + 0.05 * sin(atan(c.x, c.y) * 3.0 + s * 9.0 + vS.x * 4.0));
        if (c.y < 0.0) d = grSmin(d, max(abs(c.x) / (0.86 * pow(1.0 - y, 1.7) + (0.11 + vS.z) * sqrt(1.0 - y) + 0.001), y), 0.22);
      }
      float w = fwidth(d);
      texA = 1.0 - smoothstep(1.0 - w, 1.0 + w * 0.3, d);
      if (vS.z == 0.0) col = grWet(col, vP);
    } else if (k == 11) {
      vec2 c = (vUv - 0.5) * 2.2, e = abs(c);
      float d = max(max(e.x, e.y * (1.0 + 0.6 * vS.y)), (e.x + e.y) * 0.7 + c.x * c.y * (vS.y - 0.4)), w = fwidth(d);
      texA = 1.0 - smoothstep(1.0 - w, 1.0 + w * 0.3, d);
      col *= (vS.x > 0.0 ? 1.1 + 0.3 * vP.y : 0.55) * mix(1.0, 0.22, smoothstep(0.76 - w, 0.76 + w, d));
    } else if (k == 12) {
      vec2 c = (vUv - 0.5) * 2.3 + vec2(0.0, 0.15), e = vec2(c.x, c.y / (0.14 + vS.x));
      float brim = length(e) / 1.08, dome = length(c.y > 0.0 ? c : e) / 0.76, d = min(brim, dome), w = fwidth(d);
      texA = 1.0 - smoothstep(1.0 - w, 1.0 + w * 0.3, d);
      col *= dome < 0.86 ? vec3(1.0, 1.0, 1.5) * (0.35 + 0.6 * smoothstep(-0.2, 0.9, dot(vP, vec2(-0.55, 0.8))))
        : (dome < 1.0 ? vec3(0.12) : (brim < 0.88 ? vec3(1.5, 1.35, 3.2) : vec3(0.2)));
    } else if (k == 13) {
      float s = vS.y * 6.2831853, g = atan(vP.x, vP.y), r = length(vP);
      float d = r - 0.84 - 0.09 * sin(g * 2.0 + s) - 0.07 * sin(g * 3.0 + s * 2.7) - 0.05 * sin(g * 5.0 + s * 4.1);
      for (int i = 0; i < 3; i++) {
        float f = float(i), q = fract(s * (1.7 + f * 0.9) + f * 0.37), end = 0.55 + vS.x * (0.35 + 0.65 * q), y = clamp(-vP.y / end, 0.0, 1.0);
        vec2 c = vec2(vP.x - (f - 1.0) * 0.5 - (q - 0.5) * 0.2, vP.y + end * y);
        d = grSmin(d, length(c) - (0.13 + 0.07 * q) * (0.7 + 0.6 * smoothstep(0.6, 1.0, y)), 0.16);
      }
      float w = fwidth(d), l = dot(vP, vec2(-0.6, 0.8)) / max(r, 0.01);
      texA = (1.0 - smoothstep(-w, 0.0, d)) * mix(0.8, 0.96, smoothstep(-0.4, -0.05, d));
      col *= mix(1.0, 0.55, smoothstep(0.1, 0.9, -l) * smoothstep(-0.5, -0.1, d));
      col = mix(col, vec3(0.8, 0.92, 0.6), smoothstep(-0.3 - w, -0.3, d) * (1.0 - smoothstep(-0.18, -0.18 + w, d)) * smoothstep(0.72, 0.8, l));
      col = mix(col, vec3(0.012, 0.06, 0.004), smoothstep(-0.09 - w, -0.09, d));
    } else if (k == 3 || k == 7) {
      texA = (uHasMaps.y > 0.5 ? texture2D(uSmoke, vUv).a : grDisc(vUv) * grDisc(vUv)) * smoothstep(0.0, 0.22, vP.y);
    } else if (k == 5 || k == 6) {
      vec2 e = abs(vUv - 0.5) * 2.0;
      texA = 1.0 - smoothstep(0.78, 1.0, max(e.x, e.y));
    } else if (k == 10) {
      vec2 c = (vUv - 0.5) * 2.0;
      float star = (1.0 - smoothstep(0.0, 0.14, abs(c.x))) * (1.0 - smoothstep(0.2, 1.0, abs(c.y)))
                 + (1.0 - smoothstep(0.0, 0.14, abs(c.y))) * (1.0 - smoothstep(0.2, 1.0, abs(c.x)));
      texA = clamp(max(grDisc(vUv) * 0.7, star), 0.0, 1.0);
    } else {
      texA = uHasMaps.x > 0.5 ? texture2D(uMap, vUv).a : grDisc(vUv);
    }
    float a = texA * vAlpha;
    if (a < 0.003) discard;
    #ifdef USE_FOG
      float ff = grFogFactor(vFogDepth);
      #ifdef GR_ADDITIVE
        col *= 1.0 - ff;
      #else
        col = mix(col, fogColor, ff);
      #endif
    #endif
    gl_FragColor = vec4(col, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// DECAL_VERT. iDecal, iDecalB: see the header. uLaneZ, uBandZ = extent of the lane stripe / the x-band along +z (m), uLift = height above the
//   road (m), vZ = local z along the stripe (m), for all other kinds the world's x; vW = its width (m). 1.8.0: a puddle spreads when it comes,
//   a crack is there at once.
//   uv.y = 1 at the far (−z) edge.
const DECAL_VERT = /* glsl */`
  attribute vec4 iDecal;
  attribute vec4 iDecalB;
  uniform vec3 uColors[${NFX}];
  uniform vec2 uLaneZ;
  uniform vec2 uBandZ;
  uniform float uLift;
  varying vec2 vUv;
  varying vec4 vDecal;
  varying vec3 vColor;
  varying float vFade;
  varying float vSeed;
  varying float vEdge;
  varying float vZ;
  varying float vW;
  varying float vFogDepth;
  void main() {
    vUv = uv;
    vDecal = iDecal;
    vColor = uColors[int(iDecal.w + 0.5)];
    vFade = iDecalB.x;
    vSeed = iDecalB.z;
    vEdge = iDecalB.w;
    int k = int(iDecal.x + 0.5);
    float size = iDecal.z;
    if (k == 6 || k > 7) size *= 1.0 - exp(-iDecalB.y * 16.0) * (1.0 + iDecalB.y * 6.0);
    vW = size;
    vec3 local;
    if (k == 2) {
      vZ = mix(uLaneZ.x, uLaneZ.y, uv.y);
      local = vec3(position.x * size, 0.0, vZ);
    } else if (k == 4) {
      vZ = mix(uBandZ.x, uBandZ.y, uv.y);
      local = vec3(position.x * size, 0.0, vZ);
    } else {
      local = vec3(position.x * size, 0.0, -position.y * size);
    }
    #ifdef USE_INSTANCING
      vec4 wp = instanceMatrix * vec4(local, 1.0);
    #else
      vec4 wp = vec4(local, 1.0);
    #endif
    if (k != 2 && k != 4) vZ = wp.x;
    wp.y += uLift;
    vec4 mv = modelViewMatrix * wp;
    vFogDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

// DECAL_FRAG. uCover (1.8.0) = brightness and saturation of what covers the road, both less where the picture is tone mapped later (fx.js).
//   uHazard (round 7) = PALETTE.fx.hazard (linear), the acid mark's orange-red rim dashes. uSwipe (round 7) = the brute's swipe arc (inner
//   edge as a fraction of the outer radius, half-angle rad). c = unit disc coordinates; c.y > 0 = far (−z) side.
//   0 ring: telegraph (radial fill growing with progress) + clockwise gauge band from the far point.
//   1 arc: spit landing marker: rotating dashed circle, disc filling with progress, centre mark. Round 7 (r7 teaching:7: the tester read the
//     Queen's acid circles as "medkit / heal + circles"): the centre mark is a diagonal x (an upright + is the heal / pickup sign), every
//     other rim dash is the hazard orange-red, and the base disc is fainter (0.18 → 0.10): a hazard mark, not a pad. xq = the frame turned
//     45 degrees: its axes are the x's arms, 0.065 wide (≈ 8 cm on a 1.2 m splash: thinner ones bloomed away on High) and lifted toward
//     white, so the x reads as a bright mark over the filling disc.
//   2 lane highlight: soft fill, bright rails, chevrons flowing toward the squad (+z), faded ends.
//   3 splat: irregular blob + satellite droplets, fading with progress.
//   4 x-band: hazard-striped band with bright borders, pulsing.
//   6, 7 goo on the road (1.8.0): d = metres inside its outline: a puddle and three loose drops, or a wave: fingers in front, its back
//     follows and thins it until it tears. The body (vEdge 0) has a light lip inside its far left edge and two long glints. curb = metres to
//     the curb stones: goo whose middle lies on the road ends at them, dark edge and round corners included, goo beside the road begins behind.
//   8 broken asphalt (1.8.0): jagged cracks out of a small crater, their far lips lit. grCrack = how far (as a share of the radius) from the
//     nearest of nine cracks that run out from the middle; < 0 = in one.
//   9 rocket scorch (J21): dark and ragged, streaks thrown out by the blast, a glowing ember rim that cools in the first 0.6 s.
//   5 swipe (round 7, r7 brute look): the brute's own telegraph: an amber crescent on its squad side (+z, ang 0), from its body (uSwipe.x)
//     to its real reach (the quad edge), uSwipe.y half-angle; a bright rim (outer arc + both radial edges, da ≈ the distance to them), a
//     fill sweeping outward with the 0.8 s telegraph / the swing cooldown, claw arcs flowing toward the squad, a strobe when it swings.
//   cover: goo, cracks and scorches cover the road, telegraphs add light to it. Goo and cracks are unlit: a dark sky dims them, or they would glow at night.
const DECAL_FRAG = /* glsl */`
  uniform float uTime;
  uniform float uGain;
  uniform vec2 uCover;
  uniform vec3 uHazard;
  uniform vec2 uSwipe;
  ${FOG_DECL}
  varying vec2 vUv;
  varying vec4 vDecal;
  varying vec3 vColor;
  varying float vFade;
  varying float vSeed;
  varying float vEdge;
  varying float vZ;
  varying float vW;
  varying float vFogDepth;
  float grCrack(vec2 c, float s) {
    float r = length(c), a = (atan(c.x, c.y) / 6.2831853 + 0.5) * 9.0, id = floor(a), h = fract(sin((id + 1.0) * 12.9898 + s * 78.233) * 43758.5453);
    float way = (h - 0.5) * 0.45 + 0.34 * (abs(fract(r * (2.2 + h) + h * 5.0) - 0.5) - 0.25);
    return abs(a - id - 0.5 - way) * 0.698 * r - 0.055 * max(0.0, 1.0 - r / (0.6 + 0.4 * h));
  }
  void main() {
    int k = int(vDecal.x + 0.5);
    float prog = clamp(vDecal.y, 0.0, 1.0);
    vec2 c = (vUv - 0.5) * 2.0;
    float r = length(c);
    float aa = fwidth(r) * 1.5 + 0.002;
    float pulse = 0.85 + 0.15 * sin(uTime * 7.0);
    float alpha = 0.0;
    vec3 col = vColor;
    if (k == 0) {
      float outline = 1.0 - smoothstep(0.055 - aa, 0.055 + aa, abs(r - 0.93));
      float a01 = fract(atan(c.x, c.y) / 6.2831853);
      float af = fwidth(a01) + 0.001;
      float gauge = (1.0 - smoothstep(0.045 - aa, 0.045 + aa, abs(r - 0.8))) * (1.0 - smoothstep(prog - af, prog + af, a01)) * step(0.001, prog);
      float fillR = prog * 0.93;
      float fill = (1.0 - smoothstep(fillR - aa, fillR + aa, r)) * (0.16 + 0.34 * prog * prog);
      float front = (1.0 - smoothstep(0.03 - aa, 0.03 + aa, abs(r - fillR))) * step(0.02, prog) * step(r, 0.95);
      float full = step(0.999, prog);
      float strobe = full * (1.0 - smoothstep(0.88, 0.95, r)) * (0.2 + 0.2 * sin(uTime * 30.0));
      alpha = outline * (0.7 * pulse + 0.3 * full) + gauge * 0.9 + fill + front * 0.7 + strobe;
      col *= 1.0 + gauge * 0.6 + front * 0.5;
    } else if (k == 1) {
      float a01 = fract(atan(c.x, c.y) / 6.2831853 + uTime * 0.35);
      float cell = a01 * 12.0;
      float dash = step(0.45, fract(cell));
      float ringA = (1.0 - smoothstep(0.05 - aa, 0.05 + aa, abs(r - 0.9))) * dash;
      float hazard = step(0.5, fract(floor(cell) * 0.5));
      float disc = (1.0 - smoothstep(prog * 0.9 - aa, prog * 0.9 + aa, r)) * (0.10 + 0.45 * prog);
      vec2 xq = vec2(c.x + c.y, c.y - c.x) * 0.70710678;
      float crossX = (1.0 - smoothstep(0.065, 0.065 + aa, min(abs(xq.x), abs(xq.y)))) * (1.0 - smoothstep(0.5, 0.62, r));
      alpha = ringA * 0.95 + disc + crossX * 0.9;
      col = mix(col, uHazard, ringA * hazard);
      col = mix(col, mix(col, vec3(1.0), 0.35) * 1.25, crossX);
      col *= 1.0 + 0.5 * prog;
    } else if (k == 2) {
      float ax = abs(c.x);
      float edge = 1.0 - smoothstep(0.86, 1.0, ax);
      float rail = smoothstep(0.7, 0.86, ax) * edge;
      float chev = smoothstep(0.55, 0.7, fract(vZ * 0.45 + ax * vW * 0.18 - uTime * 1.6));
      float ends = smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.78, 1.0, vUv.y));
      alpha = (0.12 + 0.14 * chev + 0.55 * rail) * edge * ends * (0.85 + 0.15 * pulse);
      col *= 1.0 + 0.6 * rail;
    } else if (k == 3) {
      float ang = atan(c.x, c.y);
      float s = vSeed * 6.2831853;
      float rr = 0.7 + 0.12 * sin(ang * 5.0 + s) + 0.07 * sin(ang * 9.0 + s * 1.7) + 0.05 * sin(ang * 13.0 + s * 2.3);
      float blob = 1.0 - smoothstep(rr - 0.1, rr, r);
      vec2 d1 = c - 0.86 * vec2(sin(s * 3.1), cos(s * 3.1));
      vec2 d2 = c - 0.8 * vec2(sin(s * 5.3 + 2.0), cos(s * 5.3 + 2.0));
      float drops = (1.0 - smoothstep(0.07, 0.11, length(d1))) + (1.0 - smoothstep(0.05, 0.08, length(d2)));
      alpha = (blob * (0.5 + 0.3 * (1.0 - r)) + drops * 0.6) * (1.0 - prog);
    } else if (k == 4) {
      float ax = abs(c.x);
      float edge = 1.0 - smoothstep(0.86, 1.0, ax);
      float border = smoothstep(0.72, 0.86, ax) * edge;
      float hz = step(0.5, fract((vZ + c.x * vW * 0.5) * 0.8 - uTime * 1.5));
      float ends = smoothstep(0.0, 0.1, vUv.y) * (1.0 - smoothstep(0.85, 1.0, vUv.y));
      alpha = (0.14 + 0.26 * hz + 0.6 * border) * edge * ends * pulse;
      col *= 1.0 + 0.4 * border;
    } else if (k == 6 || k == 7) {
      float s = vSeed * 6.2831853, g = atan(c.x, c.y), d;
      if (k == 6) {
        d = 0.42 + 0.17 * abs(sin(g * 1.5 + s)) + 0.15 * abs(sin(g * 2.5 + s * 2.7)) + 0.09 * abs(sin(g * 4.0 + s * 4.3)) - r;
        for (int i = 0; i < 3; i++) {
          float f = float(i), q = s * (2.3 + f * 1.7) + f * 2.1;
          d = max(d, 0.12 - 0.028 * f - length(c - (0.76 + 0.05 * f) * vec2(sin(q), cos(q))));
        }
      } else {
        float o = 1.0 - (1.0 - prog) * (1.0 - prog), n = 0.6 * abs(sin(g * 3.5 + s)) + 0.4 * abs(sin(g * 6.0 + s * 3.0));
        float back = 0.72 * o * o;
        d = min(0.2 + 0.55 * o + 0.2 * n * (0.4 + o) - r, r - back);
        col *= 0.75;
      }
      float x = abs(vZ), curb = (abs(vZ - c.x * vW * 0.5) < ${ROAD_X} ? ${ROAD_X} - x : x - ${CURB_X}) - 0.07;
      d *= vW * 0.5;
      x = max(0.5 - abs(d - curb), 0.0);
      d = min(d, curb) - 0.5 * x * x + vEdge * 0.07;
      float w = fwidth(d) * 1.2 + 0.001;
      alpha = smoothstep(0.0, w, d) * (1.0 - smoothstep(0.8, 1.0, prog));
      if (vEdge < 0.5) {
        float lip = smoothstep(0.03, 0.06, d) * (1.0 - smoothstep(0.08, 0.16, d)) * smoothstep(0.1, 0.9, dot(c, vec2(-0.45, 0.9)) / max(r, 0.01));
        vec2 q = c - vec2(-0.2 + 0.16 * sin(s * 3.0), 0.2 + 0.1 * cos(s * 5.0));
        float glint = 1.0 - smoothstep(0.75, 1.0, length(vec2(q.x + q.y * 0.5, q.y * 3.6)) / 0.22);
        q -= vec2(0.33, -0.2);
        glint = max(glint, 1.0 - smoothstep(0.7, 1.0, length(vec2(q.x, q.y * 3.0)) / 0.1)) * float(k == 6);
        col *= mix(0.8, 1.15, smoothstep(0.0, 0.5, d));
        col += (lip * 0.25 + glint * 0.5) * vec3(0.5, 0.8, 0.3);
      }
    } else if (k == 8) {
      float d = grCrack(c, vSeed), pit = 0.17 + 0.05 * sin(atan(c.x, c.y) * 5.0 + vSeed * 40.0) - r, w = fwidth(d) + 0.002;
      float lit = 1.0 - smoothstep(0.0, w, grCrack(c + vec2(0.02, -0.04), vSeed));
      float dark = max(1.0 - smoothstep(0.0, w, d), smoothstep(0.0, 0.04, pit));
      alpha = max(dark * 0.95, lit * 0.5) * (1.0 - smoothstep(0.75, 1.0, prog));
      col = mix(col * 6.5, col * 0.2, dark);
    } else if (k == 9) {
      float g = atan(c.x, c.y), s = vSeed * 6.2831853;
      float q = r / (0.8 + 0.1 * sin(g * 5.0 + s) + 0.06 * sin(g * 11.0 + s * 1.9) + 0.04 * sin(g * 17.0 + s * 3.1));
      float rays = (0.5 + 0.5 * sin(g * 23.0 + s * 4.0)) * (1.0 - smoothstep(0.9, 1.25, q)) * step(0.7, q) * 0.6;
      float heat = max(0.0, 1.0 - 2.5 * prog) * smoothstep(0.35, 0.75, q) * (1.0 - smoothstep(0.8, 1.05, q));
      alpha = max(max(1.0 - smoothstep(0.55, 1.0, q), rays) * 0.92 * (1.0 - smoothstep(0.55, 1.0, prog)), heat * 0.9);
      col = mix(vec3(0.007, 0.005, 0.004) * (0.7 + 0.3 * q), col * 1.6, heat);
    } else {
      float ang = atan(c.x, -c.y);
      float da = (abs(ang) - uSwipe.y) * r;
      float side = 1.0 - smoothstep(-aa, aa, da);
      float band = (1.0 - smoothstep(0.93 - aa, 0.93 + aa, r)) * smoothstep(uSwipe.x - aa, uSwipe.x + aa, r) * side;
      float rimO = 1.0 - smoothstep(0.05 - aa, 0.05 + aa, abs(r - 0.9));
      float rimS = 1.0 - smoothstep(0.035 - aa, 0.035 + aa, abs(da));
      float rimMask = smoothstep(uSwipe.x - aa, uSwipe.x + aa, r) * (1.0 - smoothstep(0.93, 0.97, r));
      float rim = max(rimO * side, rimS * rimMask);
      float fillR = mix(uSwipe.x, 0.93, prog);
      float fill = (1.0 - smoothstep(fillR - aa, fillR + aa, r)) * band * (0.14 + 0.36 * prog * prog);
      float front = (1.0 - smoothstep(0.03 - aa, 0.03 + aa, abs(r - fillR))) * band * step(0.02, prog);
      float claw = smoothstep(0.62, 0.78, fract(r * 3.2 - uTime * 1.8)) * band * 0.22;
      float full = step(0.999, prog);
      float strobe = full * band * (0.25 + 0.25 * sin(uTime * 30.0));
      alpha = rim * (0.75 * pulse + 0.25 * full) + fill + front * 0.7 + claw + strobe;
      col *= 1.0 + front * 0.5 + rim * 0.3;
    }
    alpha *= vFade;
    bool cover = k > 5;
    if (cover && k < 9) {
      const vec3 LUMA = vec3(0.2126, 0.7152, 0.0722);
      col = mix(vec3(dot(col, LUMA)), col, k == 7 ? 1.0 : uCover.y) * uCover.x * min(1.0, 0.5 + 2.2 * dot(fogColor, LUMA));
    }
    #ifdef USE_FOG
      float ff = grFogFactor(vFogDepth);
      col = cover ? mix(col, fogColor, ff) : col * (1.0 - ff);
    #endif
    if (alpha < 0.003) discard;
    gl_FragColor = vec4(cover ? col : col * uGain, clamp(alpha, 0.0, 1.0));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * gl_FragColor.a, cover ? gl_FragColor.a : 0.0);
  }
`;

// ---------------------------------------------------------------------------------------------------
// Construction helpers (construction time only)
// ---------------------------------------------------------------------------------------------------
const _c = new Color();

/** FX_COLORS → linear Float32Array(NFX·3) for the `vec3 uColors[NFX]` uniform. */
function linearColorTable() {
  const out = new Float32Array(NFX * 3);
  for (let i = 0; i < NFX; i++) {
    _c.setHex(FX_COLORS[i]);
    out[i * 3] = _c.r; out[i * 3 + 1] = _c.g; out[i * 3 + 2] = _c.b;
  }
  return out;
}

/** The shared uTime uniform object (=== ctx.render.uniforms.uTime), or a private one in a stub harness. */
function sharedTime(ctx) {
  const r = ctx && ctx.render;
  if (r && r.uniforms && r.uniforms.uTime) return r.uniforms.uTime;
  return { value: 0 };
}

/** Linear fog uniforms (refreshed by three when material.fog is true and the scene has fog). */
function fogUniforms() {
  return {
    fogColor: { value: new Color(PALETTE.fog) },
    fogNear: { value: WORLD.fog.near },
    fogFar: { value: WORLD.fog.far },
    fogDensity: { value: 0.00025 },   // only read under FOG_EXP2 (the game uses linear Fog)
  };
}

// ---------------------------------------------------------------------------------------------------
// Factories
// ---------------------------------------------------------------------------------------------------

/**
 * GPU particle material (see the header for the attribute contract).
 * @param {object} ctx   game context (reads ctx.render.uniforms.uTime, ctx.render.textures.particle / smoke)
 * @param {'add'|'additive'|'norm'|'normal'} [variant='add']
 * @returns {ShaderMaterial}
 */
export function makeParticleMaterial(ctx, variant) {
  const additive = !(variant === 'norm' || variant === 'normal');
  const tex = ctx && ctx.render && ctx.render.textures ? ctx.render.textures : null;
  const map = tex && tex.particle ? tex.particle : null;
  const smoke = tex && tex.smoke ? tex.smoke : null;
  const uniforms = Object.assign(fogUniforms(), {
    uColors: { value: linearColorTable() },
    uHasMaps: { value: [map ? 1 : 0, smoke ? 1 : 0] },
  });
  // shared objects assigned after construction of the plain values so nothing is deep-cloned
  uniforms.uTime = sharedTime(ctx);
  uniforms.uMap = { value: map };
  uniforms.uSmoke = { value: smoke };
  const m = new ShaderMaterial({
    name: additive ? 'gr.fx.particles.add' : 'gr.fx.particles.norm',
    vertexShader: PARTICLE_VERT,
    fragmentShader: PARTICLE_FRAG,
    uniforms,
    defines: additive ? { GR_ADDITIVE: 1 } : {},
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: additive ? AdditiveBlending : NormalBlending,
    side: DoubleSide,
    // camera-facing quads: one pass (three's DoubleSide + transparent two-pass path re-resolves the program twice a frame, QA FX-2)
    forceSinglePass: true,
    fog: true,
    // additive colours are linear HDR (bloom on High/Medium, clip on Low like every HDR material, ARCH §9.4);
    // the normal variant (goo, smoke, dust …) goes through the scene's ACES like lit surfaces
    toneMapped: !additive,
  });
  return m;
}

/**
 * Instanced ground-decal material (see the header for the attribute contract).
 * @param {object} ctx game context (reads ctx.render.uniforms.uTime)
 * @returns {ShaderMaterial}
 */
export function makeDecalMaterial(ctx) {
  const uniforms = Object.assign(fogUniforms(), {
    uColors: { value: linearColorTable() },
    uLaneZ: { value: [DECAL_LANE_Z[0], DECAL_LANE_Z[1]] },
    uBandZ: { value: [DECAL_BAND_Z[0], DECAL_BAND_Z[1]] },
    uLift: { value: DECAL_Y },
    uGain: { value: DECAL_GAIN },
    uCover: { value: [1, 1] },
    uHazard: { value: new Color(PALETTE.fx.hazard) },          // Color(hex) = linear working space (like uColors)
    uSwipe: { value: [SWIPE_INNER, SWIPE_HALF_RAD] },
  });
  uniforms.uTime = sharedTime(ctx);
  const m = new ShaderMaterial({
    name: 'gr.fx.decals',
    vertexShader: DECAL_VERT,
    fragmentShader: DECAL_FRAG,
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: NormalBlending,
    premultipliedAlpha: true,   // 1.8.0: alpha 0 = additive (the shader's last line), so telegraphs and puddles share the one draw
    side: DoubleSide,
    forceSinglePass: true,   // flat ground quads: one pass, no back/front double draw (QA FX-2)
    fog: true,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  return m;
}
