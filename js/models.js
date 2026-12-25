// js/models.js — Gate Rush ModelLibrary, CharacterInstances (ARCHITECTURE §6.4).
//
// Every model in the game is procedural geometry built once in ModelLibrary.init():
//   • characters (soldier + troop variants, five zombie classes) are merged BufferGeometries whose
//     parts carry `aPart` (part id) and `aPivot` (joint position) attributes; the limb swing, bob,
//     recoil, hit flash, tint and death sink/darkening run entirely in the vertex/fragment chunks
//     injected by makeCharacterMaterial() so an InstancedMesh of 300 soldiers costs one draw call;
//   • props, gate frame/panel, crate, coin, rocket, glob, shard, tracer, muzzle and the unit quad are
//     plain merged geometries for the other modules' materials (props carry a `color` attribute).
// (The bosses are sculpted: bossrig.js.)
//
// Conventions (read by every consumer):
//   • Every character geometry faces −Z with its feet at y = 0 (the squad's forward). Zombies walk
//     toward +Z, so their owner passes yaw = π to CharacterInstances.writeMatrix. Troop meshes face −Z
//     at yaw 0.
//   • Part ids: 0 torso/static, 1 legL, 2 legR, 3 armL, 4 armR, 5 head, 6 rifle (recoil), 7 jaw (hinged in
//     the head's frame, zombies bite with it). The fraction of aPart is a piece tag (TAG): .5 emissive (eyes,
//     sacs, glow); soldiers: .125 helmet dome, .25 helmet brim (magnet glow), .75 shoulder (armour glint);
//     zombies: .25 hair, .75 shirt or hood (each zombie wears one of four, uDress).
//   • Positive angle about +X swings a hanging limb toward −Z (forward for a −Z-facing body).
//   • Per-instance data: iAnim = (phase, speed, hitTime, fireTime), iState = (death01, tintR, tintG, tintB).
//       phase    time offset (s) of the walk clock: walk = (uTime·speed + phase)·uFreq·2π. Any range
//                works (squad passes [0, 1), zombies [0, 2π)); a full cycle is 1/uFreq s.
//       speed    walk clock rate and amplitude (0 = frozen in the rest pose, 1 = class gait, amp ≤ 1.5; soldiers: beyond ± 1.75 = fallen or
//                thrown, grFlung).
//       hitTime  uTime of the last hit → flash over ZOMBIES.common.hitFlash (a soldier's is white, a zombie's his own colours).
//       fireTime uTime of the last shot → recoil over FIRE.muzzleFlash.ms (soldier classes only).
//       death01  sinks + darkens the body. Soldier classes (squad.js) pass sinceDeath / (topple + sink)
//                and sink only past the topple fraction; zombie classes (zombies.js) pass the sink
//                progress itself (0 during the topple) — each class material carries its own
//                uToppleFrac so both callers' conventions render correctly.
//   • Colours: every hex comes from PALETTE (sRGB) and is converted to linear through Color.setHex
//     before it is written into the `color` vertex attribute (the material colour stays white).
//
// Dependencies: three, three/addons BufferGeometryUtils (mergeGeometries, mergeVertices), ./util.js, ./data.js.
// No DOM, no WebGL access at import time; ctx.render is read only inside init()/factories.

import {
  BufferGeometry, BufferAttribute, InstancedBufferAttribute, Float32BufferAttribute,
  BoxGeometry, SphereGeometry, CylinderGeometry, PlaneGeometry, CircleGeometry, IcosahedronGeometry, RingGeometry,
  MeshStandardMaterial, MeshDepthMaterial, MeshBasicMaterial, RGBADepthPacking,
  InstancedMesh, Mesh, Group, Color, Vector2, Vector3, Vector4, Euler, Quaternion, Matrix4, DynamicDrawUsage, AdditiveBlending,
  Shape, ExtrudeGeometry,
} from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { Rng, hashString, clamp, smoothstep, warnOnce } from './util.js';
import {
  SQUAD, FIRE, GATE_RULES, ZOMBIES, BOSSES, TROOPS, PICKUPS, RENDER, PALETTE, DISTRICT_PROPS,
  ESCORT,                                                 // 1.5.0 (P3): the rescue truck, its survivors, plates and props
} from './data.js';

// ---------------------------------------------------------------------------------------------
// Part ids (ARCH §6.4) and the vertex-attribute budget (ARCH §6.4 "Vertex attribute budget")
// ---------------------------------------------------------------------------------------------

/** Part ids carried by `aPart`. Exported so owners can read them back (e.g. tests, debug). */
export const PART = Object.freeze({
  TORSO: 0, LEG_L: 1, LEG_R: 2, ARM_L: 3, ARM_R: 4, HEAD: 5, RIFLE: 6, JAW: 7,
});

/** Character attribute set (5 slots) + instanceMatrix (4) + iAnim/iState (2) = 11 (ARCH §6.4). */
const CHARACTER_ATTRIBUTES = ['position', 'normal', 'color', 'aPart', 'aPivot'];
const INSTANCE_MATRIX_SLOTS = 4;      // a mat4 attribute takes 4 vertex-attribute locations
const INSTANCE_DATA_SLOTS = 2;        // iAnim + iState
const VERTEX_ATTRIBUTE_BUDGET = CHARACTER_ATTRIBUTES.length + INSTANCE_MATRIX_SLOTS + INSTANCE_DATA_SLOTS;   // 11
const GUARANTEED_MAX_ATTRIBUTES = 16; // WebGL 2 minimum MAX_VERTEX_ATTRIBS (used when no renderer exists, e.g. node tools)

// Classes that use the soldier limb set and the recoil variant of the shader ('gr:char-recoil').
const SOLDIER_CLASSES = Object.freeze({ soldier: true, sniper: true, flamer: true, medic: true });
const ZOMBIE_CLASSES = Object.freeze({ walker: true, runner: true, crawler: true, brute: true, spitter: true });
const CHARACTER_CLASSES = ['soldier', 'sniper', 'flamer', 'medic', 'walker', 'runner', 'crawler', 'brute', 'spitter', 'survivor',   // 1.5.0: + survivor (escort)
  'soldierLight'];                    // 1.7.2: geometry only (CharacterInstances opts.geo); its material is the soldier's

// Death timing (SQUAD.death === ZOMBIES.common.death values). Soldier classes receive death01 over the
// whole (topple + sink) window, so their sink starts at the topple fraction; zombie classes receive the
// sink progress directly (fraction 0). See the header.
const SOLDIER_TOPPLE_FRAC = SQUAD.death.topple / (SQUAD.death.topple + SQUAD.death.sink);
const ZOMBIE_TOPPLE_FRAC = 0;
// Recoil settles over the muzzle flash duration (FIRE.muzzleFlash.ms → seconds).
const RECOIL_SECONDS = FIRE.muzzleFlash.ms / 1000;
// Death darkening target / mix (ARCH §6.4 fragment chunk: "mix toward 0.12 by iState.x·0.6").
const DEATH_DARK = 0.12;
const DEATH_DARK_MIX = 0.6;
// Extra burial depth below the body's own height so a toppled, sunk body is fully under the road.
const SINK_MARGIN = 0.15;
// The flash of a bitten soldier (a zombie lights up in his own colours instead, ZOMBIES.common.hitFlashGlow: with white he was a
// ghost, at night above all): the diffuse is mixed halfway toward white and a small emissive share keeps the shadowed side blinking.
const HIT_FLASH_DIFFUSE_MIX = 0.5;
const HIT_FLASH_EMISSIVE = 0.35;
// Piece tags carried in the fraction of aPart (see the header). Exact binary fractions (float32-safe).
const TAG = Object.freeze({ NONE: 0, HELM_DOME: 0.125, HELM_BRIM: 0.25, EMISSIVE: 0.5, SHOULDER: 0.75 });
// Soldier-class readability light (CHR-3, GDD §1/§3.1 "the squad must pop on every tier"): warm fresnel rim
// (colour × strength, exponent) plus an up-facing fill (fraction of the diffuse) — fragment-only, soldier classes.
const RIM_COLOR = [1.0 * 0.3, 0.82 * 0.3, 0.6 * 0.3];
const RIM_POWER = 2.5;
const TOP_FILL = 0.1;
// Gear glows on the soldier material (CHR-2, GDD §8.2): magnet → helmet rings purple (×0.8, 1.5 Hz pulse);
// armour → blue shoulder glint (×0.6, moving sweep). Linear multipliers of the sRGB palette colours.
const MAGNET_GLOW = 0.8;
const ARMOR_GLOW = 0.6;
// "No hit / no shot yet" sentinel for iAnim.z / iAnim.w (uTime − (−1000) → flash and recoil 0).
const IANIM_NEVER = -1e3;

// ---------------------------------------------------------------------------------------------
// GLSL — injected through onBeforeCompile (three r170 resolves #include after the hook, so the
// replacements below may themselves use #include). `attribute`/`varying` are #defined to in/out by
// three's WebGL 2 prefix, so the GLSL 1 spelling is correct here. iAnim / iState are declared here for
// both the InstancedMesh path (InstancedBufferAttribute) and single troop meshes (per-vertex copies).
// ---------------------------------------------------------------------------------------------

// One bite over t 0 .. 1 (0 = shut, 1 = wide open): the jaw opens slowly and snaps shut. Also the horde's (crowd.js).
export const GLSL_BITE = 'float grBite( float t ) { t = fract( t ); return smoothstep( 0.0, 0.6, t ) - smoothstep( 0.72, 0.84, t ); }';

// Vertex prologue: per-character data, part attributes, limb uniforms, helpers.
//   grJaw    how far a zombie's jaw hangs, out of step with its neighbours (their phase), faster near the squad (uChomp: far and near
//            bites a second, the z they fade between); a body that stands still (dying, staggered) gapes. Zombies are always instanced
//   grAngle  rotation (rad) about +X at aPivot for part p given the walk phase sine sw. Positive = toward −Z, so a hanging limb (−Y)
//            swings forward. Soldiers: both arms and the rifle sway together (they hold one weapon; the arms are baked in the aiming
//            pose pre-rotated by −uArmRest, so uArmRest brings them back onto the rifle). Zombies: each arm swings opposite its own leg
//            around the class "zombie reach" rest angle
//   grRoll   a zombie's head hangs to one side, another way for each, and lolls with its steps (a survivor's does not: uJaw 0)
//   grFlung  a fallen or thrown soldier (squad.js: a speed no walk has, |iAnim.y| > 1.75; below 0 the limbs rest)
//   grSpread his arms and legs stand apart, turned about Z in the plane of his body; in the air the arms flail
const GLSL_VERT_PROLOGUE = /* glsl */`
attribute float aPart;
attribute vec3 aPivot;
attribute vec4 iAnim;
attribute vec4 iState;
uniform float uTime;
uniform float uFreq;
uniform float uLegAmp;
uniform float uArmAmp;
uniform float uArmRest;
uniform float uBobAmp;
uniform float uRecoil;
uniform float uRecoilTime;
uniform float uSinkDepth;
uniform float uToppleFrac;
uniform float uJaw;
uniform vec4 uChomp;
uniform vec3 uDress[ 8 ];
const float GR_TAU = 6.28318530718;
float grWalkT() { return ( uTime * iAnim.y + iAnim.x ) * uFreq * GR_TAU; }
float grAmpK() { return clamp( iAnim.y, 0.0, 1.5 ); }
vec3 grRotX( vec3 v, float c, float s ) { return vec3( v.x, c * v.y - s * v.z, s * v.y + c * v.z ); }
#ifndef GR_RECOIL
	${GLSL_BITE}
	float grJaw() { return iAnim.y > 0.0 ? mix( grBite( uTime * uChomp.x + iAnim.x ), grBite( uTime * uChomp.y + iAnim.x ), smoothstep( uChomp.z, uChomp.w, instanceMatrix[ 3 ].z ) ) : 0.9; }
	vec3 grRoll( vec3 v, float sw ) {
		float a = uJaw * ( 1.2 * fract( iAnim.x * 3.1 ) - 0.6 + 0.25 * sw * grAmpK() ), c = cos( a ), s = sin( a );
		return vec3( c * v.x - s * v.y, s * v.x + c * v.y, v.z );
	}
#else
	bool grFlung() { return abs( iAnim.y ) > 1.75; }
	vec3 grSpread( vec3 v, float p, float sw ) {
		float a = ( 1.0 - 2.0 * mod( p, 2.0 ) ) * ( p > 2.5 ? 2.2 + 0.5 * sw * step( 0.0, iAnim.y ) : 0.5 ), c = cos( a ), s = sin( a );
		return vec3( c * v.x - s * v.y, s * v.x + c * v.y, v.z );
	}
#endif
float grAngle( float p, float sw ) {
	float k = grAmpK();
	if ( p < 0.5 ) return 0.0;
	if ( p < 1.5 ) return uLegAmp * sw * k;
	if ( p < 2.5 ) return - uLegAmp * sw * k;
#ifdef GR_RECOIL
	if ( p < 4.5 ) return uArmRest + uArmAmp * 0.5 * sw * k;
	if ( p < 5.5 ) return uLegAmp * 0.12 * sin( 2.0 * grWalkT() ) * k;
	if ( p < 6.5 ) return uArmAmp * 0.5 * sw * k;
#else
	if ( p < 3.5 ) return uArmRest - uArmAmp * sw * k;
	if ( p < 4.5 ) return uArmRest + uArmAmp * sw * k;
	float head = uLegAmp * 0.12 * sin( 2.0 * grWalkT() ) * k;
	return p < 5.5 ? head : head - uJaw * grJaw();
#endif
	return 0.0;
}
float grSink() { return uSinkDepth * smoothstep( uToppleFrac, 1.0, iState.x ); }
`;

const GLSL_VERT_VARYINGS = /* glsl */`
varying vec4 vGrAnim;
varying vec4 vGrState;
varying float vGrEmis;
varying float vGrPart;
`;

// Replaces <beginnormal_vertex>: rotate the normal with its part.
const GLSL_BEGINNORMAL = /* glsl */`
vec3 objectNormal = vec3( normal );
{
	float grP = floor( aPart + 0.01 );
	float grA = grAngle( grP, sin( grWalkT() ) );
	if ( grA != 0.0 ) { float c = cos( grA ); float s = sin( grA ); objectNormal = grRotX( objectNormal, c, s ); }
#ifndef GR_RECOIL
	if ( grP > 4.5 ) objectNormal = grRoll( objectNormal, sin( grWalkT() ) );
#else
	if ( grP > 0.5 && grP < 4.5 && grFlung() ) objectNormal = grSpread( objectNormal, grP, sin( grWalkT() ) );
#endif
}
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif
`;

// Replaces <begin_vertex>: limb rotation about the pivot, bob, recoil; the piece tag (TAG) for the fragment chunk; a zombie's dress
// (uDress: one of four shirts or hoods, one of four heads of hair). A fallen soldier has no rifle and no helmet any more (they shrink into
// their pivot; with |iAnim.y| > 2.25 he keeps the helmet) and his arms are straight: each hand (its place from the shoulder: DIMS.soldier
// hand − shoulder, turned by −uArmRest) moves out to where the upper arm points.
const GLSL_BEGIN = /* glsl */`
vec3 transformed = vec3( position );
{
	float grP = floor( aPart + 0.01 );
	float grT = grWalkT();
	float grA = grAngle( grP, sin( grT ) );
#ifdef GR_RECOIL
	if ( grFlung() ) {
		if ( grP > 5.5 || abs( fract( aPart ) - 0.19 ) < 0.1 && abs( iAnim.y ) < 2.25 ) transformed = aPivot;
		if ( grP > 2.5 && grP < 4.5 && distance( transformed - aPivot, grP < 3.5 ? vec3( 0.235, - 0.271, - 0.02 ) : vec3( - 0.085, - 0.075, 0.083 ) ) < 0.085 )
			transformed += grP < 3.5 ? vec3( - 0.105, - 0.106, 0.216 ) : vec3( 0.125, 0.019, 0.281 );
	}
#endif
	if ( grA != 0.0 ) { float c = cos( grA ); float s = sin( grA ); transformed = aPivot + grRotX( transformed - aPivot, c, s ); }
#ifndef GR_RECOIL
	if ( grP > 4.5 ) transformed = aPivot + grRoll( transformed - aPivot, sin( grT ) );
#else
	if ( grP > 0.5 && grP < 4.5 && grFlung() ) transformed = aPivot + grSpread( transformed - aPivot, grP, sin( grT ) );
#endif
	if ( grP < 0.5 || grP > 2.5 ) transformed.y += uBobAmp * abs( sin( grT ) ) * grAmpK();
#ifdef GR_RECOIL
	if ( grP > 2.5 && grP < 6.5 && abs( grP - 5.0 ) > 0.5 ) {
		float grR = max( 0.0, 1.0 - ( uTime - iAnim.w ) / uRecoilTime );
		transformed.z += uRecoil * grR;
	}
#endif
#ifdef GR_VARYINGS
	vGrAnim = iAnim;
	vGrState = iState;
	vGrEmis = fract( aPart );
	vGrPart = grP;
	#ifndef GR_RECOIL
		if ( vGrEmis > 0.2 && abs( vGrEmis - 0.5 ) > 0.1 ) vGrState.yzw *= uDress[ int( fract( iAnim.x * 7.3 ) * 4.0 ) + ( vGrEmis < 0.5 ? 4 : 0 ) ];
	#endif
#endif
}
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif
`;

// Replaces <project_vertex>: the death sink happens in world space (after instanceMatrix), so a
// toppled body sinks straight down whatever its pitch. Owners keep their meshes at the origin.
const GLSL_PROJECT = /* glsl */`
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition.y -= grSink();
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;
`;

// Replaces <worldpos_vertex> (shadow coordinates follow the sink).
const GLSL_WORLDPOS = /* glsl */`
#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition.y -= grSink();
	worldPosition = modelMatrix * worldPosition;
#endif
`;

const GLSL_FRAG_PROLOGUE = /* glsl */`
varying vec4 vGrAnim;
varying vec4 vGrState;
varying float vGrEmis;
varying float vGrPart;
uniform float uTime;
uniform float uHitFlashInv;
uniform float uHitFlashEmissive;
uniform float uDeathDark;
uniform float uDeathDarkMix;
uniform float uEyeEmissive;
uniform float uHitFlashMix;
uniform vec2 uViewFill;
uniform vec3 uRimColor;
uniform float uRimPower;
uniform float uTopFill;
uniform float uMagnet;
uniform float uArmor;
uniform vec3 uMagnetGlow;
uniform vec3 uArmorGlow;
`;

// Replaces <color_fragment> (ARCH §6.4): vertex colour, tint, a soldier's flash, death darkening.
const GLSL_COLOR_FRAG = /* glsl */`
#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif
float grFlash = max( 0.0, 1.0 - ( uTime - vGrAnim.z ) * uHitFlashInv );
diffuseColor.rgb *= vGrState.yzw;
#ifdef GR_RECOIL
	diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.0 ), uHitFlashMix * grFlash );
#endif
diffuseColor.rgb = mix( diffuseColor.rgb, vec3( uDeathDark ), vGrState.x * uDeathDarkMix );
`;

// Replaces <emissivemap_fragment> (keeps it, then adds): emissive eyes/sacs (fade with death), the
// hit flash on the shadowed side too, for zombies a share of the sun's and the sky's light from the camera (the sun stands behind
// them, their faces would be black), and for soldier classes the readability rim + top fill (CHR-3; a thrown one is lit on all sides, he must stand out from any road) and the gear glows (CHR-2:
// magnet helmet rings, armour shoulders).
// `normal` (view space) is defined by <normal_fragment_begin>, which runs before this chunk.
const GLSL_EMISSIVE_FRAG = /* glsl */`
#include <emissivemap_fragment>
float grTag = vGrEmis;
float grAlive = 1.0 - vGrState.x;
totalEmissiveRadiance += diffuseColor.rgb * ( step( 0.4, grTag ) * step( grTag, 0.6 ) ) * uEyeEmissive * grAlive;
#ifdef GR_RECOIL
	totalEmissiveRadiance += vec3( grFlash * uHitFlashEmissive );
#else
	totalEmissiveRadiance += diffuseColor.rgb * ( grFlash * uHitFlashEmissive );
#endif
#if ! defined( GR_RECOIL ) && NUM_DIR_LIGHTS > 0 && NUM_HEMI_LIGHTS > 0
	totalEmissiveRadiance += diffuseColor.rgb * RECIPROCAL_PI * ( uViewFill.x * directionalLights[ 0 ].color + uViewFill.y * hemisphereLights[ 0 ].skyColor ) * saturate( dot( normal, normalize( vViewPosition ) ) );
#endif
#ifdef GR_RECOIL
	{
		vec3 grV = isOrthographic ? vec3( 0.0, 0.0, 1.0 ) : normalize( vViewPosition );
		float grRim = pow( 1.0 - saturate( dot( normal, grV ) ), uRimPower );
		float grTop = abs( vGrAnim.y ) > 1.75 ? 3.5 : saturate( dot( normal, normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) ) );
		totalEmissiveRadiance += ( uRimColor * grRim + diffuseColor.rgb * ( uTopFill * grTop ) ) * grAlive;
		float grHelm = step( 0.2, grTag ) * step( grTag, 0.3 ) + 0.45 * step( 0.08, grTag ) * step( grTag, 0.18 );
		float grPulse = 0.72 + 0.28 * sin( uTime * 9.42478 );
		totalEmissiveRadiance += uMagnetGlow * ( uMagnet * grHelm * grPulse * grAlive );
		float grSh = step( 0.7, grTag ) * step( grTag, 0.8 );
		float grSweep = 0.35 + 0.65 * smoothstep( 0.55, 1.0, sin( uTime * 3.2 + vViewPosition.x * 0.9 - vViewPosition.y * 0.5 ) );
		totalEmissiveRadiance += uArmorGlow * ( uArmor * grSh * grSweep * grAlive );
	}
#endif
`;

/**
 * Replaces `#include <name>` once; throws at compile time when a required chunk is missing (a silent
 * miss would render undeformed, un-flashing characters — far harder to diagnose than an error).
 */
function replaceChunk(src, name, body, optional) {
  const tag = '#include <' + name + '>';
  if (src.indexOf(tag) < 0) {
    if (optional) return src;
    throw new Error('models: shader chunk <' + name + '> not found (three.js version mismatch?)');
  }
  return src.replace(tag, body);
}

/** Injects the character vertex chunks into a three vertex shader string. */
function injectVertex(src, recoil, withVaryings) {
  let head = '';
  if (recoil) head += '#define GR_RECOIL\n';
  if (withVaryings) head += '#define GR_VARYINGS\n' + GLSL_VERT_VARYINGS;
  let s = head + GLSL_VERT_PROLOGUE + src;
  // the depth shader includes <beginnormal_vertex> only with a displacement map and has no <worldpos_vertex>
  s = replaceChunk(s, 'beginnormal_vertex', GLSL_BEGINNORMAL, !withVaryings);
  s = replaceChunk(s, 'begin_vertex', GLSL_BEGIN, false);
  s = replaceChunk(s, 'project_vertex', GLSL_PROJECT, false);
  s = replaceChunk(s, 'worldpos_vertex', GLSL_WORLDPOS, !withVaryings);
  return s;
}

/** Injects the character fragment chunks into a three fragment shader string. */
function injectFragment(src, recoil) {
  let s = (recoil ? '#define GR_RECOIL\n' : '') + GLSL_FRAG_PROLOGUE + src;
  s = replaceChunk(s, 'color_fragment', GLSL_COLOR_FRAG, false);
  s = replaceChunk(s, 'emissivemap_fragment', GLSL_EMISSIVE_FRAG, false);
  return s;
}

// ---------------------------------------------------------------------------------------------
// Geometry dimensions. These are the art proportions of the procedural models (metres), not GDD
// tuning values; every number that IS data (panel/frame sizes, radii, heights, capacities, colours,
// limb params) is read from data.js where it is used. Characters face −Z, +X is the right hand.
// ---------------------------------------------------------------------------------------------

const DIMS = Object.freeze({
  // Compact soldier (≈ 1.36 m, ≈ 0.40 m across the elbows) so a 0.34 m hex lattice reads as a tight
  // squad rather than a blob of intersecting bodies. The rifle sits at the FIRE.muzzleOffset height.
  soldier: {
    hipY: 0.64, hipHalf: 0.068, legW: 0.11, legD: 0.13, bootH: 0.085, bootW: 0.125, bootD: 0.2,
    torsoW: 0.28, torsoH: 0.4, torsoD: 0.18, beltH: 0.05, rigH: 0.15,
    shoulderY: 1.0, shoulderHalf: 0.165, padW: 0.095, padH: 0.07, padD: 0.15,
    armW: 0.075, armD: 0.085, handS: 0.095,
    headS: 0.19, neckGap: 0.04, helmetR: 0.128, brimR: 0.142, brimH: 0.025,
    pack: { w: 0.22, h: 0.27, d: 0.11 },
    // aiming pose (final pose; the arms are stored pre-rotated by −SQUAD.limb.uArmRest)
    elbowR: [0.185, 0.82, 0.04], handR: [0.08, 0.895, -0.04],
    elbowL: [-0.1, 0.84, -0.14], handL: [0.07, 0.92, -0.26],
  },
  rifle: {
    x: 0.08, y: 0.955, recvL: 0.2, recvZ: -0.1, recvH: 0.075, recvW: 0.05,
    stockL: 0.1, stockH: 0.085, guardL: 0.11, guardH: 0.06, barrelL: 0.07, barrelS: 0.026, magH: 0.11,
    sniperExtra: 0.26, scopeL: 0.16, scopeS: 0.045,
    flamerR: 0.05, flamerL: 0.26, kit: { w: 0.2, h: 0.15, d: 0.1 },
  },
  survivor: { legLen: 0.72, legW: 0.15, legD: 0.17, hipHalf: 0.11, torsoW: 0.36, torsoH: 0.5, torsoD: 0.24,
              shoulderHalf: 0.23, armLen: 0.58, armW: 0.11, armD: 0.12, headW: 0.22, headH: 0.24, headD: 0.24 },
  props: {
    barricade: { w: 1.6, baseH: 0.3, baseD: 0.5, topH: 0.5, topD: 0.3 },
    sandbag: { w: 0.6, h: 0.22, d: 0.4 },
    building: { w: 6, h: 9, d: 6, parapet: 0.3, doorW: 1.2, doorH: 2.4 },
    tree: { trunkH: 2.6, trunkR: 0.16, branchL: 1.3, branchR: 0.06 },
    rubble: { pieces: 7, min: 0.25, max: 0.8, spread: 1.1 },
    smoke: { w: 3, h: 8 },
    lamppost: { h: 4.5, r: 0.07, armL: 0.9, headW: 0.5, headH: 0.18, headD: 0.3 },
  },
  apc: { w: TROOPS.apc.width, l: TROOPS.apc.length, h: 1.0, turretW: 1.1, turretH: 0.45, gunL: 1.4, gunR: 0.07, wheelR: 0.45, wheelW: 0.3 },
  drone: { bodyW: 0.5, bodyH: 0.16, bodyD: 0.5, armL: 0.55, rotorR: 0.55, gunL: 0.35 },
  // CHR-6 troop readability extras: sniper pallet under the TROOPS.sniper.crateH crate, additive ground ring (inner / outer
  // radius, height, opacity; the sniper ring is wider around its crate), LED intensity, translucent rotor-disc opacity.
  // Round-2 CHR-9: a lower, narrower perch (pallet 0.2 → 0.1 m high, crate 0.9 → 0.62 m, pallet 0.98 → 0.7 m, ring ×1.4 → ×1.1)
  // so sniper + crate stays ≈ 1.3 soldier columns on screen instead of ≈ 2.
  troopExtras: { palletH: 0.1, crateW: 0.62, palletW: 0.7, ringIn: 0.42, ringOut: 0.6, ringY: 0.03, ringOpacity: 0.5, sniperRing: 1.1, ledEmissive: 2.0, discOpacity: 0.15, discR: 0.5 },
  rocket: { r: 0.09, bodyL: 0.5, noseL: 0.25, finL: 0.14 },
  crate: { seam: 0.06 },
  coin: { r: 0.22, h: 0.05, segments: 14, rim: 0.03 },
  gate: { footW: 0.34, footH: 0.08, capH: 0.1, braceH: 0.16, lampW: 0.3, lampH: 0.08, chevLen: 0.46, chevW: 0.09, chevD: 0.1, chevRows: [1.3, 1.95, 2.6], chevAngle: 0.6 },
  tracerThickness: 0.04,               // ARCH §6.11 tracer BoxGeometry(0.04, 0.04, 0.9)
  shard: { w: 0.5, h: 0.4, d: 0.05 },  // ARCH §6.12 shard BoxGeometry(0.5, 0.4, 0.05)
  marker: 0.02,
});

// Module-level scratch (init-time helpers only; never retained across calls)
const _color = new Color();
const _q = new Quaternion();
const _m4 = new Matrix4();
const _va = new Vector3();
const _up = new Vector3(0, 1, 0);
const _rubbleRng = new Rng(hashString('models.rubble'));
const BALL = ZOMBIES.common.glob;

// ---------------------------------------------------------------------------------------------
// Geometry helpers (init-time only; allocation is expected here)
// ---------------------------------------------------------------------------------------------

/** BoxGeometry rotated about its own centre (X, then Y, then Z) then translated. */
function box(w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
  const g = new BoxGeometry(w, h, d);
  if (rx !== 0) g.rotateX(rx);
  if (ry !== 0) g.rotateY(ry);
  if (rz !== 0) g.rotateZ(rz);
  g.translate(x, y, z);
  return g;
}

/** Box of cross-section w × d spanning the segment a → b (limbs between two joints), plus `ext` length. */
function seg(a, b, w, d, ext = 0) {
  _va.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = _va.length();
  const g = new BoxGeometry(w, len + ext, d);
  _va.multiplyScalar(1 / len);
  _q.setFromUnitVectors(_up, _va);
  g.applyMatrix4(_m4.makeRotationFromQuaternion(_q));
  g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  return g;
}

/** Rotates a geometry about an arbitrary pivot (X, then Y, then Z) in place. */
function rotAbout(g, px, py, pz, rx = 0, ry = 0, rz = 0) {
  g.translate(-px, -py, -pz);
  if (rx !== 0) g.rotateX(rx);
  if (ry !== 0) g.rotateY(ry);
  if (rz !== 0) g.rotateZ(rz);
  g.translate(px, py, pz);
  return g;
}

/** CylinderGeometry (axis Y) rotated then translated. */
function cyl(rTop, rBot, h, seg_, x, y, z, rx = 0, ry = 0, rz = 0, open = false) {
  const g = new CylinderGeometry(rTop, rBot, h, seg_, 1, open);
  if (rx !== 0) g.rotateX(rx);
  if (ry !== 0) g.rotateY(ry);
  if (rz !== 0) g.rotateZ(rz);
  g.translate(x, y, z);
  return g;
}

/** SphereGeometry translated (optionally a dome via the theta range). */
function sphere(r, ws, hs, x, y, z, thetaLen = Math.PI) {
  const g = new SphereGeometry(r, ws, hs, 0, Math.PI * 2, 0, thetaLen);
  g.translate(x, y, z);
  return g;
}

/** Keeps the faces of a (rotated, moved) BoxGeometry whose bit is set: 1 +x, 2 −x, 4 +y, 8 −y, 16 +z, 32 −z of the unrotated box. */
function boxFaces(g, mask) {
  const p = g.attributes.position.array, n = g.attributes.normal.array, pos = [], nrm = [], idx = [];
  for (let f = 0; f < 6; f++) {
    if (!(mask & (1 << f))) continue;
    const v = pos.length / 3;
    for (let k = f * 12; k < f * 12 + 12; k++) { pos.push(p[k]); nrm.push(n[k]); }
    idx.push(v, v + 2, v + 1, v + 2, v + 3, v + 1);
  }
  const out = new BufferGeometry();
  out.setAttribute('position', new Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new Float32BufferAttribute(nrm, 3));
  out.setIndex(idx);
  g.dispose();
  return out;
}

/** Part descriptor: geometry + part id + pivot + sRGB hex (+ emissive flag, + soldier piece tag TAG.*). */
function P(geo, part, pivot, hex, emis = false, tag = TAG.NONE) {
  return { geo, part, pivot, hex, emis, tag };
}

/** Vector3 holding the linear rgb of an sRGB hex × k (init-time). */
function linearVec(hex, k) {
  _color.setHex(hex);
  return new Vector3(_color.r * k, _color.g * k, _color.b * k);
}

/** Writes the linear rgb of an sRGB hex into a Float32Array colour attribute range. */
function fillColor(arr, hex) {
  _color.setHex(hex);
  for (let i = 0; i < arr.length; i += 3) { arr[i] = _color.r; arr[i + 1] = _color.g; arr[i + 2] = _color.b; }
}

/**
 * Gives a primitive the character attribute set: `color` (linear rgb), `aPart` (part id, + 0.5 when
 * emissive), `aPivot` (joint position); deletes `uv`/`uv1` (ARCH §6.4). Returns the same geometry.
 * 1.4.0: exported (ARCH §3).
 */
export function tagPart(geo, partId, pivot, hex, emissive = false, tag = TAG.NONE) {
  if (geo.hasAttribute('uv')) geo.deleteAttribute('uv');
  if (geo.hasAttribute('uv1')) geo.deleteAttribute('uv1');
  if (!geo.hasAttribute('normal')) geo.computeVertexNormals();
  const n = geo.attributes.position.count;
  const col = new Float32Array(n * 3);
  fillColor(col, hex);
  const part = new Float32Array(n);
  part.fill(partId + (emissive ? TAG.EMISSIVE : tag));
  const piv = new Float32Array(n * 3);
  const px = pivot ? pivot[0] : 0, py = pivot ? pivot[1] : 0, pz = pivot ? pivot[2] : 0;
  for (let i = 0; i < n; i++) { piv[i * 3] = px; piv[i * 3 + 1] = py; piv[i * 3 + 2] = pz; }
  geo.setAttribute('color', new Float32BufferAttribute(col, 3));
  geo.setAttribute('aPart', new Float32BufferAttribute(part, 1));
  geo.setAttribute('aPivot', new Float32BufferAttribute(piv, 3));
  return geo;
}

/** Adds a constant `color` attribute to a prop primitive (keeps uv). */
function colorize(geo, hex) {
  const n = geo.attributes.position.count;
  const col = new Float32Array(n * 3);
  fillColor(col, hex);
  geo.setAttribute('color', new Float32BufferAttribute(col, 3));
  return geo;
}

/** Throws unless every geometry carries the same attribute names and index presence. */
function assertParity(geos, label) {
  const first = geos[0];
  const names = Object.keys(first.attributes).sort().join(',');
  const indexed = first.index !== null;
  for (let i = 1; i < geos.length; i++) {
    const g = geos[i];
    const n = Object.keys(g.attributes).sort().join(',');
    if (n !== names) throw new Error('models: attribute mismatch in "' + label + '" part ' + i + ' (' + n + ' vs ' + names + ')');
    if ((g.index !== null) !== indexed) throw new Error('models: index mismatch in "' + label + '" part ' + i);
  }
}

/** Merges already-attributed parts with mergeGeometries(parts, false); disposes the parts. */
function mergeAll(geos, label) {
  assertParity(geos, label);
  const merged = mergeGeometries(geos, false);
  if (!merged) throw new Error('models: mergeGeometries failed for "' + label + '"');
  for (let i = 0; i < geos.length; i++) geos[i].dispose();
  merged.computeBoundingBox();
  merged.computeBoundingSphere();
  merged.userData.tris = merged.index ? merged.index.count / 3 : merged.attributes.position.count / 3;
  merged.userData.height = merged.boundingBox.max.y - merged.boundingBox.min.y;
  merged.name = label;
  return merged;
}

/** Tags every part descriptor and merges them into one character geometry. */
function mergeParts(parts, label) {
  const geos = new Array(parts.length);
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    geos[i] = tagPart(p.geo, p.part, p.pivot, p.hex, p.emis, p.tag || TAG.NONE);
  }
  return mergeAll(geos, label);
}

/** Colourises prop primitives (uv kept) and merges them. */
function mergeProps(entries, label) {
  const geos = new Array(entries.length);
  for (let i = 0; i < entries.length; i++) geos[i] = colorize(entries[i].geo, entries[i].hex);
  return mergeAll(geos, label);
}

// ---------------------------------------------------------------------------------------------
// Character builders — return part descriptor arrays (untagged; mergeParts tags and merges them)
// ---------------------------------------------------------------------------------------------

/**
 * Weapon held in the soldier's aiming pose (part RIFLE, pivot = right shoulder): rifle, long scoped
 * rifle (sniper), flame gun (flamer) or a medkit (medic). Baked in its final pose (not pre-rotated).
 */
function weaponParts(variant) {
  const d = DIMS.soldier, r = DIMS.rifle;
  const t = PALETTE.troop;
  const hex = PALETTE.soldier.rifle;
  const pivot = [d.shoulderHalf, d.shoulderY, 0];
  const out = [];
  const x = r.x, y = r.y;
  if (variant === 'medic') {
    out.push(P(box(r.kit.w, r.kit.h, r.kit.d, x - 0.04, y - 0.02, -0.17), PART.RIFLE, pivot, t.medic));
    out.push(P(box(r.kit.w * 0.5, 0.05, 0.012, x - 0.04, y - 0.02, -0.17 - r.kit.d / 2 - 0.004), PART.RIFLE, pivot, t.medicCross));
    out.push(P(box(0.05, r.kit.h * 0.6, 0.012, x - 0.04, y - 0.02, -0.17 - r.kit.d / 2 - 0.004), PART.RIFLE, pivot, t.medicCross));
    return out;
  }
  const recvZ0 = r.recvZ + r.recvL / 2;                 // back of the receiver
  const recvZ1 = r.recvZ - r.recvL / 2;                 // front of the receiver
  out.push(P(box(r.recvW, r.recvH, r.recvL, x, y, r.recvZ), PART.RIFLE, pivot, hex));                                     // receiver
  out.push(P(box(r.recvW * 0.9, r.stockH, r.stockL, x, y - 0.012, recvZ0 + r.stockL / 2), PART.RIFLE, pivot, hex));        // stock
  if (variant === 'flamer') {
    out.push(P(cyl(r.flamerR, r.flamerR * 0.8, r.flamerL, 7, x, y + 0.005, recvZ1 - r.flamerL / 2, Math.PI / 2), PART.RIFLE, pivot, t.flamerTank));   // flame tube
    out.push(P(box(0.035, 0.035, 0.24, x + 0.05, y - 0.04, r.recvZ + 0.06), PART.RIFLE, pivot, hex));                          // hose stub
    return out;
  }
  out.push(P(box(0.04, r.magH, 0.055, x, y - r.recvH / 2 - r.magH / 2 + 0.01, r.recvZ - 0.03), PART.RIFLE, pivot, hex));   // magazine
  out.push(P(box(r.recvW + 0.008, r.guardH, r.guardL, x, y + 0.004, recvZ1 - r.guardL / 2), PART.RIFLE, pivot, PALETTE.soldier.webbing));   // handguard
  const barrelL = variant === 'sniper' ? r.barrelL + r.sniperExtra : r.barrelL;
  out.push(P(box(r.barrelS, r.barrelS, barrelL, x, y + 0.012, recvZ1 - r.guardL - barrelL / 2), PART.RIFLE, pivot, hex));  // barrel
  if (variant === 'sniper') {
    out.push(P(box(r.scopeS, r.scopeS, r.scopeL, x, y + r.recvH / 2 + r.scopeS / 2 + 0.01, r.recvZ - 0.02), PART.RIFLE, pivot, hex));   // scope
  }
  return out;
}

/** Muzzle tip of a variant's weapon in soldier body space (troop markers; same formulas as weaponParts). */
function weaponTip(variant, out) {
  const r = DIMS.rifle;
  const recvZ1 = r.recvZ - r.recvL / 2;
  out.x = r.x;
  if (variant === 'flamer') { out.y = r.y + 0.005; out.z = recvZ1 - r.flamerL; return out; }
  const barrelL = variant === 'sniper' ? r.barrelL + r.sniperExtra : r.barrelL;
  out.y = r.y + 0.012; out.z = recvZ1 - r.guardL - barrelL;
  return out;
}

/** One soldier arm in the aiming pose (shoulder → elbow → hand), pre-rotated by −uArmRest about the shoulder. */
function soldierArm(parts, side, elbow, hand, sleeveHex, skinHex) {
  const d = DIMS.soldier;
  const part = side < 0 ? PART.ARM_L : PART.ARM_R;
  const sh = [side * d.shoulderHalf, d.shoulderY, 0];
  const pre = -SQUAD.limb.uArmRest;
  const geos = [
    { g: seg(sh, elbow, d.armW, d.armD, d.armW * 0.5), hex: sleeveHex },
    { g: seg(elbow, hand, d.armW * 0.92, d.armD * 0.92), hex: sleeveHex },
    { g: box(d.handS, d.handS, d.handS, hand[0], hand[1], hand[2]), hex: skinHex },
  ];
  for (let i = 0; i < geos.length; i++) {
    rotAbout(geos[i].g, sh[0], sh[1], sh[2], pre);
    parts.push(P(geos[i].g, part, sh, geos[i].hex));
  }
}

/**
 * Soldier and troop bodies (variant 'soldier' | 'sniper' | 'flamer' | 'medic'), ≈ 1.36 m, ≈ 390 tris:
 * helmet with brim, chest rig, belt, shoulder pads, backpack, boots, weapon in a two-handed aim.
 */
function soldierParts(variant) {
  const d = DIMS.soldier;
  const c = PALETTE.soldier;
  const t = PALETTE.troop;
  let uniform = c.uniform, legs = c.uniform, helmet = c.helmet, pack = c.backpack, rig = c.webbing, hasPack = true;
  if (variant === 'sniper') { uniform = t.sniperCoat; legs = t.sniperCoat; helmet = t.sniperCoat; pack = c.webbing; }
  else if (variant === 'flamer') { uniform = t.flamerSuit; legs = t.flamerSuit; helmet = t.flamerSuit; hasPack = false; rig = c.boots; }
  else if (variant === 'medic') { uniform = t.medic; legs = c.uniform; helmet = t.medic; pack = t.medic; }
  const parts = [];
  const hipY = d.hipY;
  for (let s = -1; s <= 1; s += 2) {
    const part = s < 0 ? PART.LEG_L : PART.LEG_R;
    const piv = [s * d.hipHalf, hipY, 0];
    parts.push(P(box(d.legW, hipY - d.bootH + 0.02, d.legD, s * d.hipHalf, d.bootH + (hipY - d.bootH) / 2 - 0.01, 0), part, piv, legs));
    parts.push(P(box(d.bootW, d.bootH, d.bootD, s * d.hipHalf, d.bootH / 2, -0.03), part, piv, c.boots));
  }
  const torsoPiv = [0, hipY, 0];
  const top = hipY + d.torsoH;
  parts.push(P(box(d.torsoW, d.torsoH, d.torsoD, 0, hipY + d.torsoH / 2, 0), PART.TORSO, torsoPiv, uniform));
  parts.push(P(box(d.torsoW + 0.02, d.rigH, d.torsoD + 0.03, 0, top - d.rigH / 2 - 0.06, -0.004), PART.TORSO, torsoPiv, rig));    // chest rig
  parts.push(P(box(d.torsoW + 0.02, d.beltH, d.torsoD + 0.02, 0, hipY + d.beltH / 2 + 0.01, 0), PART.TORSO, torsoPiv, rig));       // belt
  for (let s = -1; s <= 1; s += 2) {
    // shoulder pads + the webbing straps over them (TAG.SHOULDER: armour glint, CHR-2)
    parts.push(P(box(d.padW, d.padH, d.padD, s * (d.shoulderHalf - 0.03), top - d.padH / 2 + 0.02, 0), PART.TORSO, torsoPiv, uniform, false, TAG.SHOULDER));
    parts.push(P(box(0.05, 0.02, d.torsoD + 0.02, s * 0.07, top + 0.005, 0), PART.TORSO, torsoPiv, rig, false, TAG.SHOULDER));
  }
  const packY = top - d.pack.h / 2 - 0.04, packZ = d.torsoD / 2 + d.pack.d / 2 - 0.01;
  if (hasPack) parts.push(P(box(d.pack.w, d.pack.h, d.pack.d, 0, packY, packZ), PART.TORSO, torsoPiv, pack));
  if (variant === 'soldier' && c.accent !== undefined) {
    // team accent (CHR-3): a tan bedroll strapped on top of the pack — the brightest thing seen from the chase camera
    parts.push(P(cyl(0.048, 0.048, d.pack.w + 0.03, 6, 0, packY + d.pack.h / 2 + 0.04, packZ, 0, 0, Math.PI / 2), PART.TORSO, torsoPiv, c.accent));
  }
  if (variant === 'flamer') {
    // fuel tanks on the back (GDD §15 flamethrower tank #E07A2A), merged into the body (no extra mesh)
    for (let s = -1; s <= 1; s += 2) {
      parts.push(P(cyl(0.065, 0.065, 0.36, 8, s * 0.07, top - 0.2, d.torsoD / 2 + 0.07), PART.TORSO, torsoPiv, t.flamerTank));
      parts.push(P(sphere(0.065, 8, 3, s * 0.07, top - 0.02, d.torsoD / 2 + 0.07, Math.PI / 2), PART.TORSO, torsoPiv, t.flamerTank));
    }
    parts.push(P(box(0.24, 0.045, 0.05, 0, top - 0.33, d.torsoD / 2 + 0.07), PART.TORSO, torsoPiv, c.rifle));
  }
  const headPiv = [0, top, 0];
  const headY = top + d.neckGap + d.headS / 2;
  parts.push(P(box(d.headS, d.headS, d.headS, 0, headY, 0), PART.HEAD, headPiv, c.skin));
  parts.push(P(sphere(d.helmetR, 8, 3, 0, headY + 0.02, 0.005, Math.PI / 2), PART.HEAD, headPiv, helmet, false, TAG.HELM_DOME));   // helmet dome
  parts.push(P(cyl(d.brimR, d.brimR, d.brimH, 8, 0, headY + 0.02, 0.005), PART.HEAD, headPiv, helmet, false, TAG.HELM_BRIM));      // helmet brim (magnet ring)
  if (variant === 'soldier') {                                                             // 1.8.0: eyes and a shouting mouth, seen when he is thrown
    for (const [x, y, w, h] of [[-0.045, -0.02, 0.035, 0.05], [0.045, -0.02, 0.035, 0.05], [0, -0.069, 0.07, 0.032]]) {
      parts.push(P(boxFaces(box(w, h, 0.01, x, headY + y, -d.headS / 2), 32), PART.HEAD, headPiv, c.rifle));
    }
  }
  const sleeve = variant === 'medic' ? t.medic : uniform;
  soldierArm(parts, 1, d.elbowR, d.handR, sleeve, c.skin);
  soldierArm(parts, -1, d.elbowL, d.handL, sleeve, c.skin);
  const w = weaponParts(variant);
  for (let i = 0; i < w.length; i++) parts.push(w[i]);
  return parts;
}

/**
 * 1.7.2 (GDD §3.1): the light soldier that fills the places beyond the tier's detailed ones, 188 triangles against 390. It is
 * soldierParts('soldier') minus what the game's cameras never see (all look down from behind; pixel shares per face: harness
 * r13/army/facecensus.mjs), so size, colours, piece tags, pivots and pose cannot drift apart.
 */
function lightSoldierParts() {
  const d = DIMS.soldier;
  const reshape = (g, make) => {                        // another shape about the part's centre c, size s
    g.computeBoundingBox();
    const out = make(g.boundingBox.getCenter(new Vector3()), g.boundingBox.getSize(new Vector3()));
    g.dispose();
    return out;
  };
  // the legs reach far enough into the torso that no gap opens above a swinging leg (its top face is gone)
  const leg = (g) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > d.hipY / 2) p.setY(i, p.getY(i) + 0.085);
    return boxFaces(g, 51);
  };
  const bedroll = (g) => reshape(g, (c, s) => new CylinderGeometry(s.z / 2, s.z / 2, s.x, 3, 1, false, -Math.PI / 3, Math.PI)   // the half facing up and back
    .rotateZ(Math.PI / 2).translate(c.x, c.y, c.z));
  const dome = (g) => reshape(g, (c, s) => {            // two rings; the middle one 3 % out hides as much of the head box as the three do
    const out = sphere(d.helmetR, 8, 2, 0, 0, 0, Math.PI / 2), p = out.attributes.position;
    for (let i = 9; i < 18; i++) p.setXYZ(i, p.getX(i) * 1.03, p.getY(i) * 1.03, p.getZ(i) * 1.03);
    return out.translate(c.x, c.y - s.y / 2, c.z);
  });
  const brim = (g) => reshape(g, (c) => {               // side and ledge as one slope, its upper edge lit from above
    const out = cyl(d.brimR - 0.02, d.brimR, d.brimH, 8, c.x, c.y, c.z, 0, 0, 0, true);
    for (let i = 0; i < 9; i++) out.attributes.normal.setXYZ(i, 0, 1, 0);
    return out;
  });
  // per part, in soldierParts' order: the box faces kept (boxFaces bits), 0 = never seen, or the function above
  const light = [
    leg, 54, leg, 53,                                   // leg, boot (left, right)
    55, 55, 55,                                         // torso, chest rig, belt
    54, 4, 53, 4,                                       // shoulder pad, strap (left, right)
    23, bedroll,                                        // backpack
    55, dome, brim, 0, 0, 0,                            // head, helmet, face
    43, 16, 0, 58, 50, 4,                               // upper arm, forearm, hand (right, left)
    5, 0, 0, 5, 4,                                      // rifle: receiver, stock, magazine, handguard, barrel
  ];
  const full = soldierParts('soldier'), out = [];
  if (full.length !== light.length) throw new Error('models: lightSoldierParts lists ' + light.length + ' parts, soldierParts has ' + full.length);
  for (let i = 0; i < full.length; i++) {
    const p = full[i], keep = light[i];
    if (keep === 0) { p.geo.dispose(); continue; }
    p.geo = typeof keep === 'function' ? keep(p.geo) : boxFaces(p.geo, keep);
    out.push(p);
  }
  return out;
}

// ---- the five ordinary zombies (1.8.0) -------------------------------------------------------
// Cartoon monsters out of tapered, bent tubes, flat shaded like the soldiers. One source for the class geometry and for the horde's two
// body LODs (crowd.js).
//   top   the body's highest point (cm); it is scaled to ZOMBIES[type].height
//   at    per part id the joint x, y, z, then the part's own turn about X, Y, Z (rad); the jaw's joint lies in the head's frame
//   rows  [part, colour, sides, hide, ring, ring, …]; a ring = x, y, z, half width, half depth (cm from the joint, facing −Z);
//         one ring alone = a flat patch facing −Z
//     part    PART id, + 10 also mirrored on the other side (a limb to the next id), + 100 also in the near horde, + 200 in the far one,
//             + 400 in the near one with every second ring, + 800 not in the class body (the far horde drops every second ring of a row
//             the near one has too)
//     colour  index into ZOMBIE_COLORS, + 100 × the index for the faces toward the front
//     sides   of the tube, + 10 per further copy: the row then ends with the step x, y, z from one copy to the next (20 % more per ring:
//             claws spread)
//     hide    sides nobody sees: 1 front, 2 back, 4 −x, 8 +x, 16 top, 32 bottom; + 64 closes the first ring, + 128 the last
export const ZOMBIE_COLORS = ['skin', 'cloth', 'pants', 'pale', 'eyes', 'hair', 'bone', 'flesh', 'mouth', 'goo', 'glow'];
const BODIES = {
  // big crooked head, underbite, one arm too long, the shirt torn open over the ribs, one bare foot
  walker: { top: 160, at: [[0, 0, 0], [-10, 64, 3], [10, 64, 3], [-20, 109, -13, -0.5, 0, -0.12], [21, 107, -15, 0.12, 0, 0.1], [2, 116, -19, 0.06, 0.12, -0.08], [0, 0, 0], [0, 5, -3]], rows: [
    // legs: a whole trouser leg in a boot, a torn one over a bare foot
    [701, 2, 4, 0, 0, 5, 0, 9, 10, -2, -28, -3, 8, 9, -2, -50, 1, 9, 10],
    [501, 8, 4, 128, -2, -50, 6, 7, 8, -2, -58, -2, 8, 6, -2, -59, -13, 8, 5],
    [102, 2, 4, 0, 0, 5, 0, 9, 10, 2, -27, -4, 10, 10],
    [302, 0, 4, 0, 0, 4, 0, 6, 6, 1, -56, 2, 5, 5],
    [102, 0, 4, 128, 1, -58, 6, 5, 5, 2, -61, -14, 8, 3],
    [2, 2, 14, 14, 5, -25, -13, 4, 1, 6, -38, -12, 0, 0, -8, 0, 0],
    // torso: shirt, a rag of it behind, ragged hem, the wound with its ribs
    [300, 1, 4, 192, 0, 60, 4, 15, 10, 1, 99, -8, 20, 13, 2, 114, -15, 13, 9],
    [100, 1, 4, 13, 5, 64, 12.6, 9, 0.6, 8, 42, 14, 0, 0],
    [0, 1, 24, 14, -10, 62, -7, 5, 1, -12, 50, -7, 0, 0, 10, 0, 0],
    [100, 7, 4, 0, -4, 87, -18.4, 8, 8],
    [0, 6, 24, 34, -12, 94, -17, 1.5, 1.5, 4, 92, -21, 1.5, 1.5, 0, -6, 1],
    // the short arm in its sleeve
    [103, 1, 4, 64, 0, 5, 0, 8, 8, -2, -17, 0, 7, 8],
    [703, 0, 4, 64, 0, 4, 0, 5, 5, -3, -34, 1, 4, 4, -2, -50, -3, 4, 4],
    [103, 0, 4, 128, -2, -48, -3, 4, 3, -2, -58, -6, 6, 3],
    [3, 6, 13, 0, -6, -57, -6, 1.6, 1.6, -7, -67, -10, 0, 0, 7, 0, 0],
    // the long one, bare
    [704, 0, 4, 64, 0, 5, 0, 7, 7, 3, -33, 3, 5, 5, 2, -64, -3, 5, 5],
    [104, 0, 4, 128, 2, -62, -3, 6, 4, 2, -75, -7, 8, 3],
    [104, 6, 23, 0, -4, -74, -7, 1.8, 1.8, -5, -88, -12, 0, 0, 6, 0, 0],
    // head: skull, the hair a cap from the forehead down to the nape with two tufts, brow, one big and one small eye in their sockets, an ear
    [305, 0, 4, 128, 0, 0, -3, 12, 9, 0, 13, -6, 15.5, 13, 0, 27, -6, 13, 10],
    [305, 5, 6, 0, 0, 16, -2, 17.5, 19, 1, 37, 3, 12, 0],
    [105, 5, 13, 0, -8, 32, 2, 5, 5, -16, 43, 0, 0, 0, 13, 3, 3],
    [105, 0, 4, 2, -14, 22, -17, 3, 3, 14, 24, -17, 3, 3],
    [5, 8, 4, 0, -7, 16, -19.4, 6, 5], [5, 8, 4, 0, 7, 17, -19.4, 5, 4],
    [305, 4, 4, 0, -7, 16, -20, 4.4, 4], [305, 4, 4, 0, 7, 17, -20, 3.2, 3],
    [5, 8, 14, 0, -6, 15, -20.6, 1.3, 1.3, 12.5, 2, 0],
    [105, 0, 4, 0, 14, 15, -1, 3, 4, 24, 20, 3, 0, 0],
    [105, 8, 4, 0, 0, 3, -16, 11, 4],
    // jaw: wide, thrust forward, crooked teeth, drool
    [307, 3, 4, 128, 0, -4, 3, 13, 5, 0, -5, -19, 15, 5],
    [107, 6, 14, 2, -11, 0, -17, 2.6, 1.6, -11, 9, -18, 1, 1, 13, 0, 0], [7, 6, 14, 2, -4, 0, -17, 2.4, 1.6, -4, 6, -17, 1, 1, 13, 0, 0],
    [7, 9, 3, 0, 9, -8, -18, 2, 2, 9, -20, -18, 0, 0],
  ] },
  // a lean sprinter bent low: a ragged hood, the head stretched out, long clawed arms swept back, spikes down the spine
  runner: { top: 141, at: [[0, 0, 0], [-9, 78, 12], [9, 78, 12], [-15, 108, -22], [15, 108, -22], [0, 112, -32, 0.1, 0, 0.08], [0, 0, 0], [0, -4, -4]], rows: [
    // legs: torn shorts, thin shanks bent like a dog's, long toes
    [111, 2, 4, 0, 0, 4, 0, 8, 10, -2, -26, -12, 8, 9],
    [111, 0, 4, 0, -2, -22, -11, 4, 5, -2, -50, 9, 4, 4, -2, -72, -1, 4, 4],
    [1011, 0, 3, 0, 0, 4, 0, 7, 9, -2, -75, 0, 4, 4],
    [11, 0, 4, 128, -2, -73, 3, 4, 4, -2, -76, -18, 7, 2],
    // torso: bare below, the hood's shoulders above with two torn tails, spikes swept back
    [300, 0, 4, 64, 0, 72, 16, 11, 9, 0, 102, -9, 13, 10],
    [300, 1, 4, 128, 0, 98, -4, 15, 11, 0, 110, -20, 19, 13, 0, 114, -36, 13, 10],
    [100, 1, 4, 13, -4, 108, 1.5, 11, 0.6, -6, 82, 23, 0, 0], [100, 1, 4, 13, 10, 108, 1.5, 5, 0.6, 11, 95, 12, 0, 0],
    [100, 3, 33, 0, 0, 84, 16, 3.4, 5, 0, 89, 38, 0, 0, 0, 11, -11],
    // arms
    [113, 1, 4, 0, 2, 2, -2, 7, 7, -8, -4, 8, 6, 6],
    [713, 0, 4, 0, -6, -3, 6, 4, 4, -20, -8, 24, 4, 4, -26, -30, 40, 4, 3],
    [113, 0, 4, 128, -26, -28, 38, 4, 3, -28, -38, 48, 6, 3],
    [13, 6, 23, 0, -32, -37, 47, 1.7, 1.7, -35, -53, 59, 0, 0, 4, 0, 0],
    // head: the hood with a spike through it, the face looking out of it, eyes under an angry brow, a long snout with two fangs
    [305, 1, 6, 162, 1, 20, 19, 6, 0, 0, 14, 4, 14, 12, 0, 7, -13, 15, 15],
    [105, 6, 3, 0, 1, 22, 9, 3.4, 4.5, 2, 26, 33, 0, 0],
    [305, 0, 4, 128, 0, 6, -10, 12, 12, 0, 4, -20, 11, 10],
    [315, 4, 4, 0, 6, 8, -20.6, 4.4, 3.6],
    [115, 0, 4, 2, 12, 16, -19, 2.4, 2.4, 0, 10, -22, 2.4, 2.4],
    [105, 3, 4, 160, 0, 0, -16, 9, 5, 0, -3, -36, 6, 4],
    [15, 6, 3, 0, 4, -5, -33, 1.6, 1.6, 4, -13, -34, 0, 0],
    // jaw: a long trap of small teeth
    [107, 3, 4, 128, 0, -5, 0, 8, 3, 0, -8, -29, 7, 3],
    [107, 8, 4, 47, 0, -2, -4, 6, 3, 0, -5, -28, 5, 3],
    [7, 6, 23, 0, -5, -6, -27, 1.8, 1.8, -5, 2, -28, 0, 0, 5, 0, 0],
  ] },
  // drags itself on two strong arms: a jaw as wide as the body, the spine showing, a stump in rags
  crawler: { top: 66, at: [[0, 0, 0], [0, 24, 24], [0, 0, 0], [-14, 37, -10], [14, 37, -10], [0, 38, -18, 0.05, 0, 0.08], [0, 0, 0], [0, -4, -2]], rows: [
    [300, 1, 4, 0, 0, 34, -20, 15, 11, 0, 37, 0, 18, 12, 0, 27, 22, 14, 10],
    [301, 0, 4, 0, 0, 4, -6, 11, 8, 0, -9, 18, 8, 6], [301, 2, 4, 128, 0, -6, 12, 10, 8, 0, -15, 38, 6, 6],
    [101, 6, 4, 0, 0, -14, 36, 2.6, 2.6, 0, -13, 50, 1.6, 1.6],
    [100, 6, 34, 0, 0, 46, -8, 3, 4, 0, 58, -4, 0, 0, 0, -3, 12],
    // arms: torn sleeves, elbows high, knuckles on the road
    [313, 1, 4, 64, 2, -4, 0, 10, 9, -14, 21, 1, 10, 8],
    [713, 0, 4, 0, -12, 18, 1, 9, 7, -23, 15, 0, 9, 7, -23, -24, -6, 7, 8],
    [113, 0, 4, 128, -23, -25, 0, 8, 6, -24, -32, -16, 10, 5],
    [13, 6, 23, 0, -31, -32, -15, 2, 2, -32, -36, -27, 0, 0, 7, 0, 0],
    // head
    [305, 0, 4, 128, 0, 6, 4, 13, 10, 0, 9, -12, 17, 11, 0, 5, -24, 15, 7],
    [105, 0, 4, 2, -15, 13, -23, 2.6, 2.6, 15, 14, -23, 2.6, 2.6],
    [305, 4, 4, 0, -8, 7, -25, 4.4, 3.4], [305, 4, 4, 0, 8, 8, -25, 3.2, 2.7], [5, 8, 14, 0, -7, 6, -25.6, 1.3, 1.3, 14, 1, 0],
    [105, 8, 4, 12, 0, 0, 4, 14, 5, 0, -1, -22, 13, 4],
    // jaw
    [307, 3, 4, 128, 0, -8, 4, 16, 4, 0, -9, -30, 19, 5],
    [107, 7, 4, 47, 0, -4, 0, 10, 3, 0, -4, -25, 12, 3],
    [117, 6, 4, 2, 15, -5, -27, 2.8, 2, 15, 7, -28, 0.4, 0.4], [117, 6, 14, 2, 3, -5, -28, 2.4, 2, 3, 4, -29, 0.6, 0.6, 6, 0, 0],
    [7, 9, 3, 0, -8, -12, -29, 2, 2, -8, -22, -29, 0, 0],
  ] },
  // a wall: a tiny head sunk between huge uneven shoulders, tusks, one giant fist, bone spikes, raw plum muscle, a scarred belly
  brute: { top: 280, at: [[0, 0, 0], [-27, 88, 8], [27, 88, 8], [-68, 206, -6, -0.35, 0, -0.1], [68, 212, -8, -0.3, 0, 0.08], [-4, 214, -36, 0.1, 0, 0.1], [0, 0, 0], [0, 2, -2]], rows: [
    [11, 2, 4, 0, 0, 8, 0, 23, 23, -3, -44, -7, 20, 21],
    [311, 0, 4, 0, 0, 4, 0, 15, 16, -4, -72, 4, 14, 15],
    [111, 0, 4, 128, -4, -76, 14, 16, 12, -5, -81, -24, 23, 7],
    [11, 6, 23, 0, -16, -82, -23, 3, 3, -17, -87, -37, 0, 0, 11, 0, 0],
    [11, 2, 14, 14, 8, -40, -29, 8, 1, 10, -60, -26, 0, 0, -16, 0, 0],
    // torso

    [500, 0, 8, 192, 0, 98, 2, 42, 36, 0, 132, -8, 54, 44, 0, 176, -2, 66, 42, 0, 214, 8, 66, 34, 0, 238, 18, 36, 20],
    [1000, 0, 4, 0, 0, 98, 2, 42, 36, 0, 176, -2, 66, 42, 0, 238, 14, 42, 0],
    [0, 7, 4, 2, -18, 150, -48, 3, 3, -2, 132, -51, 3, 3, 12, 110, -41, 2, 2],
    [0, 6, 24, 2, -20, 138, -51, 1.6, 1.6, -6, 148, -51, 1.6, 1.6, 10, -13, 4],
    [100, 7, 4, 130, 28, 180, -30, 30, 26, 26, 178, -46, 24, 18],
    // the smaller arm, a claw
    [103, 0, 4, 64, 6, 26, 4, 14, 16, -6, 8, 0, 26, 25, -10, -22, 0, 20, 20],
    [503, 0, 4, 0, -8, -16, 0, 15, 15, -14, -58, 2, 17, 17, -14, -92, -6, 13, 13],
    [103, 0, 4, 128, -14, -88, -6, 15, 12, -14, -112, -14, 20, 10],
    [1003, 0, 3, 64, 0, 18, 0, 22, 22, -14, -110, -12, 16, 12],
    [3, 6, 23, 0, -28, -110, -13, 4, 4, -32, -135, -25, 0, 0, 14, 0, 0],
    // the giant one: muscle, spikes, the fist
    [104, 7, 4, 64, -8, 34, 6, 18, 20, 8, 14, 0, 34, 33, 14, -24, 0, 28, 28],
    [504, 0, 4, 0, 12, -18, 0, 20, 20, 18, -56, 2, 26, 26, 18, -92, -4, 24, 24],
    [104, 3, 4, 128, 18, -86, -4, 29, 25, 16, -108, -12, 34, 31, 14, -138, -16, 29, 26],
    [1004, 7, 3, 64, 0, 28, 2, 27, 27, 14, -24, 0, 29, 29], [1004, 0, 3, 0, 14, -20, 0, 21, 21, 16, -134, -14, 32, 28],
    [104, 6, 23, 0, 4, 40, 4, 6, 7, 7, 68, 10, 0, 0, 15, -12, -2],
    // head
    [305, 0, 4, 130, 0, -4, 2, 15, 15, 0, 12, -4, 17, 17, 0, 26, 2, 12, 12],
    [105, 0, 4, 2, -17, 18, -19, 4, 4, 17, 18, -19, 4, 4],
    [315, 4, 4, 0, 7.5, 10, -23.4, 4.6, 3],
    [105, 8, 4, 0, 0, -1, -22, 14, 6],
    [307, 3, 4, 128, 0, -8, 4, 19, 7, 0, -10, -26, 22, 8],
    [117, 6, 4, 2, 16, -4, -22, 4, 4, 19, 18, -25, 0, 0], [7, 6, 14, 2, -6, -4, -24, 3, 2, -5, 4, -25, 2, 1, 11, 0, 0],
    [7, 9, 3, 0, -10, -15, -25, 3, 3, -10, -36, -25, 0, 0],
  ] },
  // a walking blister on thin bowed legs: a toad's head with bulging eyes and puffed cheeks, glowing throat and belly, boils on the back
  spitter: { top: 160, at: [[0, 0, 0], [-13, 58, 4], [13, 58, 4], [-24, 104, -6, 0, 0, -0.3], [24, 104, -6, 0, 0, 0.3], [0, 124, -12, 0, 0, -0.06], [0, 0, 0], [0, 8, -14]], rows: [
    [711, 2, 4, 0, 0, 6, 0, 8, 8, -6, -26, -6, 6, 6, -2, -49, 3, 6, 6],
    [11, 0, 4, 128, -2, -50, 7, 5, 6, -4, -55, -19, 12, 3],
    // belly
    [100, 1000, 8, 64, 0, 46, 0, 12, 12, 0, 58, -4, 28, 28, 0, 80, -8, 36, 35, 0, 102, -4, 28, 27, 0, 116, 0, 16, 14],
    [1000, 0, 4, 0, 0, 50, -2, 14, 14, 0, 62, -6, 32, 31, 0, 94, -6, 31, 30, 0, 118, 0, 15, 12], [1000, 10, 4, 0, 0, 80, -38, 17, 17],
    // throat pouch
    [100, 1000, 6, 2, 0, 98, -20, 8, 6, 0, 110, -26, 19, 14, 0, 126, -22, 14, 10],
    // boils
    [10, 0, 4, 0, 17, 108, 6, 10, 10, 22, 119, 12, 7, 7], [10, 10, 4, 128, 21, 118, 11, 6, 6, 24, 124, 14, 3, 3],
    [910, 10, 4, 0, 17, 108, 6, 10, 10, 24, 126, 14, 0, 0],

    // arms on the belly
    [513, 0, 4, 128, 0, 3, 0, 5, 5, -6, -22, 2, 4, 4, 0, -44, -4, 4, 3],
    [13, 0, 4, 128, 0, -43, -4, 4, 3, 1, -53, -6, 5, 2],
    [13, 6, 13, 0, -3, -52, -6, 1.5, 1.5, -5, -61, -9, 0, 0, 7, 0, 0],
    // head: cheeks, crown, the eyes on their bumps
    [305, 0, 8, 128, 0, -4, 0, 13, 11, 0, 7, -4, 22, 16, 0, 20, 0, 15, 13, 0, 27, 3, 8, 8],
    [315, 0, 4, 130, 9, 16, -6, 7, 7, 11, 34, -8, 6.5, 6.5],
    [315, 4, 4, 0, 11, 28, -15.4, 4.6, 4.4], [15, 8, 4, 0, 10, 27, -16, 1.6, 2.4],
    // pursed lips, acid
    [107, 3, 6, 0, 0, 0, 0, 8, 7, 0, -1, -14, 6, 5], [107, 8, 6, 0, 0, -1, -13, 5, 4],
    [7, 9, 3, 0, 0, -5, -12, 3, 2, 0, -25, -14, 0, 0],
  ] },
};

/**
 * The faces of a zombie body in metres: [{ v: 3 or 4 corners (Vector3), n, part, pivot, c: colour index }]. lod 0 = the class body, 1 = the
 * near horde's (tubes of at most 6 sides), 2 = the far horde's (4 sides, limbs 3; every second ring of a row it shares with the near one).
 */
export function zombieFaces(type, lod = 0) {
  const { top, at, rows } = BODIES[type], out = [], k = ZOMBIES[type].height / top, V = (a, i) => new Vector3().fromArray(a, i);
  const J = at.map((a) => new Matrix4().makeRotationFromEuler(new Euler(a[3], a[4], a[5])).setPosition(...a));
  J[PART.JAW].premultiply(J[PART.HEAD]);
  for (const [code, color, sides, hide, ...num] of rows) {
    const id = code % 10, use = code / 100 | 0, limb = id > 0 && id < 5, more = sides / 10 | 0, D = V(more ? num.splice(-3) : [0, 0, 0]), last = num.length / 5 - 1;
    if (lod ? !(use & lod) : use & 8) continue;
    const n = Math.min(sides % 10, lod > 1 ? (limb ? 3 : 4) : lod ? 6 : 9), f = n === 3 ? 1.3 : 1 / Math.cos(Math.PI / n), step = lod && use & (lod > 1 ? 1 : 4) ? 2 : 1;
    for (let e = 0; e <= more; e++) for (let s = 1; s >= (code % 100 > 9 ? -1 : 1); s -= 2) {
      const part = s < 0 && limb ? id + 1 : id, m = J[part], pivot = V([0, 0, 0]).setFromMatrixPosition(m).multiplyScalar(k), C = [], Q = [];
      for (let i = 0; i <= last; i = i < last ? Math.min(i + step, last) : last + 1) C.push(V(num, i * 5).addScaledVector(D, e + e * i * 0.2).setX((num[i * 5] + D.x * (e + e * i * 0.2)) * s));
      const R = C.length - 1, way = (i) => (i < 0 || i >= R ? V([0, 0, 0]) : C[i + 1].clone().sub(C[i]).normalize());
      let v = V(R && Math.abs(way(0).x) > 0.8 ? [0, 0, 1] : [1, 0, 0]);   // the half width lies along x (along z on a tube that starts along x), the half depth across it
      C.forEach((p, i) => {
        const o = Math.min(i * step, last) * 5 + 3, t = R ? way(i - 1).add(way(i)).normalize() : V([0, 0, -1]);
        v = i ? v.addScaledVector(t, -v.dot(t)).normalize() : t.clone().cross(v).normalize();   // carried along the tube: a bend never twists it
        const u = v.clone().cross(t);
        p.t = t; Q[i] = [];
        for (let j = 0; j < n; j++) { const a = (j + 0.5) / n * 2 * Math.PI; Q[i].push(p.clone().addScaledVector(u, Math.cos(a) * f * num[o]).addScaledVector(v, Math.sin(a) * f * num[o + 1])); }
      });
      const face = (q, o) => {                            // o = an outward direction
        const a = q[2].clone().sub(q[0]).cross((q[3] || q[0]).clone().sub(q[1]));
        if (a.dot(o) < 0) { a.negate(); q.reverse(); }
        const h = a.normalize(), w = h.toArray().map(Math.abs), x = w.indexOf(Math.max(...w)), front = x > 1 && h.z < 0;
        if (hide & (front ? 1 : x > 1 ? 2 : x ? (h.y > 0 ? 16 : 32) : h.x * s < 0 ? 4 : 8)) return;
        out.push({ v: q.map((g) => g.clone().applyMatrix4(m).multiplyScalar(k)), n: h.transformDirection(m), part, pivot, c: front && color > 99 ? color / 100 : color % 100 });
      };
      const cap = (i, z) => { for (let j = 1, q = Q[i]; j < n - 1; j += 2) face([q[0], q[j], q[j + 1], q[j + 2]].filter((g) => g), C[i].t.clone().multiplyScalar(z)); };
      for (let i = 0; i < R; i++) for (let j = 0; j < n; j++) {
        const l = (j + 1) % n, q = [];
        for (const g of [Q[i][j], Q[i][l], Q[i + 1][l], Q[i + 1][j]]) if (!q.some((h) => h.distanceToSquared(g) < 1e-6)) q.push(g);
        if (q[2]) face(q, q[0].clone().add(q[2]).sub(C[i]).sub(C[i + 1]));
      }
      if (hide & 64) cap(0, -1);
      if (hide & 128 || !R) cap(R, 1);
    }
  }
  return out;
}

/** The class geometry of a zombie type: the character attribute set, ZOMBIES[type].height tall (HP bars, hit capsules, blob shadows). */
function zombieGeometry(type) {
  const pal = { ...PALETTE.zombie, ...PALETTE.zombie[type] }, tag = { eyes: TAG.EMISSIVE, glow: TAG.EMISSIVE, cloth: TAG.SHOULDER, hair: TAG.HELM_BRIM };
  const A = { position: [], normal: [], color: [], aPart: [], aPivot: [] }, idx = [];
  for (const f of zombieFaces(type)) {
    const name = ZOMBIE_COLORS[f.c], b = A.aPart.length;
    _color.setHex(pal[name]);
    for (const p of f.v) {
      const o = A.aPart.push(f.part + (tag[name] || 0)) * 3 - 3;
      p.toArray(A.position, o); f.n.toArray(A.normal, o); _color.toArray(A.color, o); f.pivot.toArray(A.aPivot, o);
    }
    idx.push(b, b + 1, b + 2); if (f.v[3]) idx.push(b, b + 2, b + 3);
  }
  const g = new BufferGeometry();
  for (const n in A) g.setAttribute(n, new Float32BufferAttribute(A[n], n === 'aPart' ? 1 : 3));
  g.setIndex(idx);
  return mergeAll([g], type);
}

/** Part descriptors for a soldier class or the survivor (the five zombies: zombieGeometry). */
function characterParts(classId) {
  if (SOLDIER_CLASSES[classId]) return soldierParts(classId);
  if (classId === 'survivor') return survivorParts();     // 1.5.0 (P3)
  if (classId === 'soldierLight') return lightSoldierParts();   // 1.7.2
  throw new Error('models: unknown character class "' + classId + '"');
}

// ---------------------------------------------------------------------------------------------
// Props, gate pieces, pickups and projectile geometries (plain BufferGeometries for the other
// modules' materials; props carry a `color` attribute and keep `uv`)
// ---------------------------------------------------------------------------------------------

/**
 * Gate frame (GATE_RULES.frame; GDD §4.1): two posts, top bar, feet, end caps, corner gussets, a pair
 * of sign lamps on the bar and "^" chevron wedges on both posts' camera-facing (+Z) faces.
 * position/normal/uv only (gates.js adds `iFrame`). Layout contract with materials.js gateFrame():
 * the chevrons are the ONLY vertices with z ≥ postW/2 − 0.005 inside y ∈ [rows[0] − 0.5, rows[2] + 0.3];
 * each wedge is centred sin(angle)·len·0.45 below its row on x = ±(barW/2 − postW/2), so the shader can
 * classify them and rotate them 180° into "v" down-chevrons on negative gate types.
 */
function buildGateFrame() {
  const f = GATE_RULES.frame;
  const g = DIMS.gate;
  const postX = f.barW / 2 - f.postW / 2;
  const barY = f.postH + f.postW / 2;
  const drop = Math.sin(g.chevAngle) * g.chevLen * 0.45;
  const dx = Math.cos(g.chevAngle) * g.chevLen * 0.45;
  const chevZ = f.postW / 2 + g.chevD / 2;
  const geos = [];
  for (let s = -1; s <= 1; s += 2) {
    geos.push(box(f.postW, f.postH, f.postW, s * postX, f.postH / 2, 0));                                  // post
    geos.push(box(g.footW, g.footH, g.footW, s * postX, g.footH / 2, 0));                                  // foot plate
    geos.push(box(f.postW * 1.5, g.capH, f.postW * 1.5, s * postX, barY + f.postW / 2 + g.capH / 2, 0));    // end cap
    const gx = s * (postX - f.postW / 2 - g.braceH * 0.35);
    geos.push(box(g.braceH * 1.2, f.postW * 0.5, f.postW * 0.7, gx, f.postH - g.braceH * 0.35, 0, 0, 0, s * Math.PI / 4));   // corner gusset
    for (let r = 0; r < g.chevRows.length; r++) {
      const y = g.chevRows[r] - drop;
      geos.push(box(g.chevLen, g.chevW, g.chevD, s * postX - dx, y, chevZ, 0, 0, g.chevAngle));            // "/"
      geos.push(box(g.chevLen, g.chevW, g.chevD, s * postX + dx, y, chevZ, 0, 0, -g.chevAngle));           // "\"
    }
  }
  geos.push(box(f.barW, f.postW + 0.02, f.postW + 0.02, 0, barY, 0));                                    // top bar
  for (let s = -1; s <= 1; s += 2) {
    geos.push(box(g.lampW, g.lampH, f.postW * 0.8, s * f.barW * 0.18, barY + f.postW / 2 + g.lampH / 2, 0));   // sign lamps
  }
  return mergeAll(geos, 'gateFrame');
}

/** Crate: PICKUPS.crate.size box (feet at y = 0) with bright seam rails and a lid emblem (vertex colours). */
function buildCrate() {
  const s = PICKUPS.crate.size;
  const t = DIMS.crate.seam;
  const h = s / 2;
  const body = PALETTE.props.sandbag[1];
  const seam = PALETTE.ui.primary;
  const entries = [{ geo: box(s - 0.02, s - 0.02, s - 0.02, 0, h, 0), hex: body }];
  for (let a = -1; a <= 1; a += 2) {
    for (let b = -1; b <= 1; b += 2) {
      entries.push({ geo: box(t, s, t, a * h, h, b * h), hex: seam });          // vertical edges
      entries.push({ geo: box(s, t, t, 0, h + a * h, b * h), hex: seam });      // x edges
      entries.push({ geo: box(t, t, s, a * h, h + b * h, 0), hex: seam });      // z edges
    }
  }
  entries.push({ geo: box(s * 0.5, 0.02, s * 0.5, 0, s + 0.005, 0), hex: seam });   // lid emblem
  return mergeProps(entries, 'crate');
}

/** Coin: disc with a raised centre (embossed look), facing ±Z (spin about Y flips it edge-on). */
function buildCoin() {
  const c = DIMS.coin;
  const geos = [
    new CylinderGeometry(c.r, c.r, c.h, c.segments),
    new CylinderGeometry(c.r - c.rim * 2, c.r - c.rim * 2, c.h + c.rim, c.segments),
  ];
  const g = mergeAll(geos, 'coin');
  g.rotateX(Math.PI / 2);
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

/** Rocket pointing −Z: body cylinder, nose cone, nozzle, three fins. */
function buildRocket() {
  const r = DIMS.rocket;
  const entries = [
    { geo: cyl(r.r, r.r, r.bodyL, 8, 0, 0, 0, Math.PI / 2), hex: PALETTE.props.barricade },
    { geo: cyl(0.001, r.r, r.noseL, 8, 0, 0, -r.bodyL / 2 - r.noseL / 2, -Math.PI / 2), hex: PALETTE.fx.rocket },
    { geo: cyl(r.r * 0.6, r.r * 0.8, 0.08, 8, 0, 0, r.bodyL / 2 + 0.04, Math.PI / 2), hex: PALETTE.soldier.rifle },
  ];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const fin = box(0.02, r.finL, r.finL, 0, r.r + r.finL / 2 - 0.01, r.bodyL / 2 - r.finL / 2);
    fin.rotateZ(a);
    entries.push({ geo: fin, hex: PALETTE.soldier.rifle });
  }
  return mergeProps(entries, 'rocket');
}

/** Concrete jersey barrier with red/white chevron stripes on both faces. */
function buildBarricade() {
  const d = DIMS.props.barricade;
  const c = PALETTE.props;
  const entries = [
    { geo: box(d.w, d.baseH, d.baseD, 0, d.baseH / 2, 0), hex: c.barricade },
    { geo: box(d.w, d.topH, d.topD, 0, d.baseH + d.topH / 2, 0), hex: c.barricade },
    { geo: box(d.w * 1.02, 0.06, d.topD + 0.02, 0, d.baseH + d.topH - 0.03, 0), hex: c.barricade },
  ];
  const stripes = 5;
  for (let i = 0; i < stripes; i++) {
    const x = -d.w / 2 + (i + 0.5) * (d.w / stripes);
    const hex = (i % 2 === 0) ? c.barricadeRed : c.barricadeWhite;
    entries.push({ geo: box(d.w / stripes - 0.04, d.topH * 0.6, 0.02, x, d.baseH + d.topH * 0.45, -d.topD / 2 - 0.01, 0, 0, 0.35), hex });
    entries.push({ geo: box(d.w / stripes - 0.04, d.topH * 0.6, 0.02, x, d.baseH + d.topH * 0.45, d.topD / 2 + 0.01, 0, 0, -0.35), hex });
  }
  return mergeProps(entries, 'barricade');
}

/**
 * 1.8.0: the ball of acid of spitters and bosses, glossy like the goo drops beside it (fxmaterials.js grWet) but in the lighter green of the marks, a touch
 * yellower. Its dark edge is the inside of a larger ball; the glint is what glows. It is drawn unlit and never turns (writeBall): the light on it stays put.
 */
function buildAcidBall(r) {
  const c = lin3(PALETTE.fx.acid, BALL.glow), rim = indexed(new IcosahedronGeometry(r * (1 + BALL.edge), 2)), glint = new CircleGeometry(r * 0.27, 9).translate(0, 0, r * 1.02).lookAt(new Vector3(-0.34, 0.75, 0.57));
  rim.index.array.reverse();                                                    // seen from inside
  return mergeKind([{ geo: rim, hex: PALETTE.goo.dark }, { geo: glint, rgb: [3, 3.2, 2.2] }, {
    geo: new IcosahedronGeometry(r, 2), fn: (x, y, z) => {
      const l = (y * 0.76 - x * 0.55 - z * 0.34) / r, d = 0.3 + 0.7 * smoothstep(-0.9, 0.2, l) + 0.15 * smoothstep(0.15, 0.95, l);
      return [(c[0] + 0.12) * d, c[1] * d, c[2] * d];
    },
  }], 'glob');
}

/** A flying ball for writeBall: x y z, its velocity, its size (in an array: a double that crosses a call is boxed). */
export const BALL_AT = new Float64Array(7);
/** Writes the ball's matrix at M[o]: longer along its velocity the faster it is, thinner across, never turned. (Its last row stays as InstancedMesh made it.) */
export function writeBall(M, o) {
  const vx = BALL_AT[3], vy = BALL_AT[4], vz = BALL_AT[5], v2 = vx * vx + vy * vy + vz * vz, k = 1 + Math.min(BALL.stretch * Math.sqrt(v2), BALL.longest), a = BALL_AT[6] / Math.sqrt(k), b = (BALL_AT[6] * k - a) / v2;
  M[o] = a + b * vx * vx; M[o + 5] = a + b * vy * vy; M[o + 10] = a + b * vz * vz;
  M[o + 1] = M[o + 4] = b * vx * vy; M[o + 2] = M[o + 8] = b * vx * vz; M[o + 6] = M[o + 9] = b * vy * vz;
  M[o + 12] = BALL_AT[0]; M[o + 13] = BALL_AT[1]; M[o + 14] = BALL_AT[2];
}

/** Sandbag stack 3 + 2 + 1, alternating the two sandbag tones. */
function buildSandbags() {
  const d = DIMS.props.sandbag;
  const c = PALETTE.props.sandbag;
  const entries = [];
  const rows = [3, 2, 1];
  let k = 0;
  for (let r = 0; r < rows.length; r++) {
    const n = rows[r];
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * (d.w * 0.95);
      entries.push({ geo: box(d.w, d.h, d.d, x, d.h / 2 + r * d.h * 0.92, (r % 2) * 0.05, 0, (r % 2 ? -1 : 1) * 0.06 * (i - (n - 1) / 2), 0), hex: c[k++ % 2] });
    }
  }
  return mergeProps(entries, 'sandbags');
}

/**
 * 1.8.0: a chunky toy car, nose +z, wheels at y = 0, 200 tris: the wreck on the CHASE's road, and in a police car's colours the one a boss throws. `belly`:
 * it rolls over, so it has a lighter floor, two axles and an exhaust pipe with its silencer (32 tris).
 */
function buildCar(paint, trim, belly) {
  const c = PALETTE.props, entries = [];
  // a box about (x, y, z), a times as wide and b times as long at its top, with those faces (boxFaces)
  const add = (hex, w, h, l, x, y, z, faces, a, b) => {
    const g = boxFaces(box(w, h, l, 0, 0, 0), faces), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) * a, p.getY(i), p.getZ(i) * b);
    entries.push({ geo: g.translate(x, y, z), hex });
  };
  add(paint, 1.8, 0.6, 4.2, 0, 0.66, 0, 63, 0.94, 0.96);
  add(paint, 1.6, 0.56, 2.3, 0, 1.22, -0.25, 63, 0.8, 0.66);                   // cabin
  add(c.glass, 1.56, 0.36, 1.86, 0, 1.22, -0.25, 3, 0.87, 0.73);                // side windows, a post between them, wind screen and rear window
  add(paint, 1.58, 0.36, 0.12, 0, 1.22, -0.25, 3, 0.87, 1);
  add(c.glass, 1.3, 0.36, 2.18, 0, 1.22, -0.25, 48, 0.84, 0.77);
  add(trim, 1.92, 0.18, 4.5, 0, 0.52, 0, 63, 1, 1);                             // both bumpers and the strip along the doors
  for (let s = -1; s < 2; s += 2) {
    add(PALETTE.troop.apcLight, 0.4, 0.22, 0.02, s * 0.56, 0.78, 2.08, 16, 1, 1);
    add(c.barricadeRed, 0.3, 0.14, 0.02, s * 0.6, 0.78, -2.08, 32, 1, 1);
    add(s < 0 ? c.barricadeRed : c.car[1], 0.44, 0.15, 0.3, s * 0.22, 1.56, -0.3, s < 0 ? 54 : 53, 0.9, 0.7);   // the light bar on the roof
    for (let z = -1.3; z < 2; z += 2.6) entries.push({ geo: cyl(0.28, 0.44, 0.34, 8, s * 0.84, 0.44, z, 0, 0, -s * Math.PI / 2).deleteAttribute('uv'), hex: c.tyre });
  }
  if (belly) {
    add(c.car[2], 0.9, 0.06, 3.4, 0, 0.32, 0, 8, 1, 1);
    for (let z = -1.3; z < 2; z += 2.6) add(c.barricade, 1.4, 0.16, 0.18, 0, 0.29, z, 56, 1, 1);
    add(c.barricade, 0.13, 0.12, 2.9, 0.26, 0.26, -0.75, 43, 1, 1);
    add(c.rust, 0.44, 0.18, 0.85, 0.26, 0.24, -0.35, 59, 1, 1);
  }
  const out = mergeProps(entries, 'car'), { position: P, normal: N, color: C } = out.attributes, dark = belly ? 0.06 : 0.12;
  for (let i = 0; i < P.count; i++) {
    if (Math.abs(P.getX(i)) > 1 && Math.abs(N.getX(i)) > 0.99) C.setXYZ(i, 0.8, 0.8, 0.7);   // hub caps
    if (N.getY(i) < -0.99 && P.getY(i) > 0.3) C.setXYZ(i, dark, dark, dark);                 // the underside
  }
  return out;
}

/** Ruined building block: box with uv for the windows map, parapet, dark doorway, broken corner. */
function buildBuilding() {
  const d = DIMS.props.building;
  const c = PALETTE.props;
  const entries = [
    { geo: box(d.w, d.h, d.d, 0, d.h / 2, 0), hex: c.building },
    { geo: box(d.w + 0.3, d.parapet, d.d + 0.3, 0, d.h + d.parapet / 2, 0), hex: c.building },
    { geo: box(d.doorW, d.doorH, 0.2, 0, d.doorH / 2, d.d / 2), hex: c.window },
    { geo: box(d.w * 0.4, 0.4, 0.3, -d.w * 0.2, d.h - 0.2, -d.d / 2), hex: c.rust },
  ];
  return mergeProps(entries, 'building');
}

/** Dead tree: tapered trunk and three bare branches. */
function buildTree() {
  const d = DIMS.props.tree;
  const hex = PALETTE.props.tree;
  const entries = [{ geo: cyl(d.trunkR * 0.6, d.trunkR, d.trunkH, 6, 0, d.trunkH / 2, 0), hex }];
  const angles = [0.5, 2.6, 4.4];
  for (let i = 0; i < 3; i++) {
    const tilt = 0.55 + i * 0.12;
    const y = d.trunkH * (0.55 + i * 0.15);
    const b = cyl(d.branchR * 0.4, d.branchR, d.branchL, 5, 0, d.branchL / 2, 0);
    b.rotateZ(tilt);
    b.rotateY(angles[i]);
    b.translate(0, y, 0);
    entries.push({ geo: b, hex });
  }
  return mergeProps(entries, 'tree');
}

/** Rubble: deterministic cluster of tumbled blocks (seeded locally, never ctx.rng). */
function buildRubble() {
  const d = DIMS.props.rubble;
  const c = PALETTE.props;
  const rng = _rubbleRng;
  const entries = [];
  for (let i = 0; i < d.pieces; i++) {
    const w = rng.range(d.min, d.max), h = rng.range(d.min * 0.6, d.max * 0.6), dp = rng.range(d.min, d.max);
    const x = rng.range(-d.spread, d.spread), z = rng.range(-d.spread, d.spread);
    entries.push({ geo: box(w, h, dp, x, h * 0.4, z, rng.range(-0.3, 0.3), rng.range(0, Math.PI), rng.range(-0.3, 0.3)), hex: (i % 3 === 0) ? PALETTE.road.asphalt : c.building });
  }
  return mergeProps(entries, 'rubble');
}

/** Lamppost: pole, base, arm, head and the lamp lens (lit-window tone for an emissive material). */
function buildLamppost() {
  const d = DIMS.props.lamppost;
  const c = PALETTE.props;
  const entries = [
    { geo: cyl(d.r * 0.8, d.r, d.h, 6, 0, d.h / 2, 0), hex: PALETTE.road.curb },
    { geo: cyl(d.r * 1.6, d.r * 1.8, 0.3, 6, 0, 0.15, 0), hex: PALETTE.road.curb },
    { geo: box(d.armL, 0.08, 0.08, -d.armL / 2 + 0.05, d.h - 0.04, 0), hex: PALETTE.road.curb },
    { geo: box(d.headW, d.headH, d.headD, -d.armL + 0.1, d.h - 0.13, 0), hex: PALETTE.road.curb },
    { geo: box(d.headW * 0.8, 0.03, d.headD * 0.8, -d.armL + 0.1, d.h - 0.23, 0), hex: c.windowLit },
  ];
  return mergeProps(entries, 'lamppost');
}

/**
 * APC hull (TROOPS.apc footprint, centred, front at −Z; CHR-6): hull with exposed wheels, sloped glacis
 * with a light housing, fenders, turret with a commander hatch and mantlet, rear doors with tail lights
 * and jerry cans (the chase camera sees the back), roof hatches, panel lines and an orange air
 * recognition panel on the roof (reads from above). Wheels and lights are separate meshes.
 */
function buildApcBody() {
  const d = DIMS.apc;
  const c = PALETTE.troop;
  const s = PALETTE.soldier;
  const y0 = d.wheelR - 0.1;
  const hullW = d.w * 0.76, hullL = d.l * 0.8, zc = 0.1;
  const rearZ = zc + hullL / 2, roofY = y0 + d.h;
  const wheelX = d.w / 2 - d.wheelW / 2;
  const line = s.boots;
  const entries = [
    { geo: box(hullW, d.h, hullL, 0, y0 + d.h / 2, zc), hex: c.apc },
    { geo: box(hullW, d.h * 0.7, d.l * 0.25, 0, y0 + d.h * 0.42, -d.l * 0.42, 0.5), hex: c.apc },                 // sloped glacis
    { geo: box(hullW + 0.02, 0.1, d.l * 0.2, 0, y0 + d.h * 0.62, -d.l * 0.44, 0.5), hex: line },                   // glacis lip
    { geo: box(d.turretW, d.turretH, d.turretW * 0.9, 0, roofY + d.turretH / 2, 0.2), hex: c.apc },
    { geo: box(d.turretW + 0.06, 0.05, d.turretW * 0.9 + 0.06, 0, roofY + d.turretH, 0.2), hex: line },          // turret roof rim
    { geo: cyl(0.2, 0.2, 0.08, 10, 0.18, roofY + d.turretH + 0.05, 0.32), hex: s.webbing },                       // commander hatch
    { geo: cyl(d.gunR, d.gunR, d.gunL, 8, 0, roofY + d.turretH * 0.6, 0.2 - d.turretW * 0.45 - d.gunL / 2, Math.PI / 2), hex: s.rifle },
    { geo: cyl(d.gunR * 1.8, d.gunR * 1.8, 0.25, 8, 0, roofY + d.turretH * 0.6, 0.2 - d.turretW * 0.45 - 0.1, Math.PI / 2), hex: s.rifle },   // mantlet
    { geo: box(0.06, 0.9, 0.06, -hullW * 0.4, roofY + 0.45, rearZ - 0.25), hex: s.rifle },                        // antenna
    { geo: box(0.9, 0.03, 0.62, 0, roofY + 0.015, rearZ - 0.62), hex: PALETTE.ui.primary },                       // air recognition panel
    { geo: box(0.42, 0.05, 0.42, -0.42, roofY + 0.025, -0.55), hex: s.webbing },                                  // driver hatch
    { geo: box(0.36, 0.05, 0.36, 0.45, roofY + 0.025, rearZ - 0.62), hex: s.webbing },                            // troop hatch
    // rear: doors, seam, handles, tail lights, jerry cans
    { geo: box(hullW * 0.62, d.h * 0.8, 0.05, 0, y0 + d.h * 0.45, rearZ + 0.02), hex: s.webbing },
    { geo: box(0.03, d.h * 0.8, 0.07, 0, y0 + d.h * 0.45, rearZ + 0.03), hex: line },
    { geo: box(0.12, 0.04, 0.06, -0.14, y0 + d.h * 0.45, rearZ + 0.06), hex: s.rifle },
    { geo: box(0.12, 0.04, 0.06, 0.14, y0 + d.h * 0.45, rearZ + 0.06), hex: s.rifle },
    { geo: box(0.12, 0.1, 0.04, -hullW * 0.42, y0 + d.h * 0.8, rearZ + 0.02), hex: PALETTE.props.barricadeRed },
    { geo: box(0.12, 0.1, 0.04, hullW * 0.42, y0 + d.h * 0.8, rearZ + 0.02), hex: PALETTE.props.barricadeRed },
    { geo: box(0.16, 0.36, 0.1, -hullW * 0.42, y0 + d.h * 0.3, rearZ + 0.06), hex: PALETTE.props.rust },
    { geo: box(0.16, 0.36, 0.1, hullW * 0.42, y0 + d.h * 0.3, rearZ + 0.06), hex: PALETTE.props.rust },
  ];
  // panel lines across the roof and along both flanks, fenders over the wheels, sills
  const lines = [-0.75, 0.0, 0.75];
  for (let i = 0; i < lines.length; i++) entries.push({ geo: box(hullW + 0.01, 0.012, 0.04, 0, roofY + 0.006, lines[i]), hex: line });
  for (let sx = -1; sx <= 1; sx += 2) {
    entries.push({ geo: box(0.012, 0.04, hullL, sx * (hullW / 2 + 0.006), y0 + d.h * 0.7, zc), hex: line });
    entries.push({ geo: box(d.wheelW + 0.1, 0.05, d.l * 0.9, sx * wheelX, d.wheelR * 2 + 0.05, -0.05), hex: c.apc });
    entries.push({ geo: box(0.08, 0.16, d.l * 0.9, sx * (hullW / 2 + 0.03), y0 + 0.05, -0.05), hex: line });
  }
  return mergeProps(entries, 'apc');
}

/** APC running gear: six tyres + hubs in one merged mesh (axles along X, origin at the hull centre). */
function buildApcWheels() {
  const d = DIMS.apc;
  const wheelX = d.w / 2 - d.wheelW / 2;
  const entries = [];
  for (let sx = -1; sx <= 1; sx += 2) {
    for (let zi = -1; zi <= 1; zi++) {
      const z = zi * (d.l * 0.34);
      entries.push({ geo: cyl(d.wheelR, d.wheelR, d.wheelW, 12, sx * wheelX, d.wheelR, z, 0, 0, Math.PI / 2), hex: PALETTE.props.tyre });
      entries.push({ geo: cyl(d.wheelR * 0.5, d.wheelR * 0.5, d.wheelW + 0.04, 6, sx * wheelX, d.wheelR, z, 0, 0, Math.PI / 2), hex: PALETTE.troop.apc });
    }
  }
  return mergeProps(entries, 'apcWheels');
}

/** APC lights (one glow mesh, origin at the nose): two headlights and a turret spotlight the chase camera sees. */
function buildApcLights() {
  const d = DIMS.apc;
  return mergeAll([
    box(0.34, 0.16, 0.08, -d.w * 0.28, 0, 0),
    box(0.34, 0.16, 0.08, d.w * 0.28, 0, 0),
    box(0.3, 0.1, 0.1, 0, d.h * 0.45 + d.turretH * 0.85, d.l * 0.5 + 0.2 - d.turretW * 0.45 - 0.06),
  ], 'apcLight');
}

/** Drone body (CHR-6): hub, dark canopy, rear stripe, four arms with motor pods, under-slung gun. Discs and LED are separate meshes. */
function buildDroneBody() {
  const d = DIMS.drone;
  const c = PALETTE.troop;
  const entries = [
    { geo: box(d.bodyW, d.bodyH, d.bodyD, 0, 0, 0), hex: c.drone },
    { geo: box(d.bodyW * 0.62, d.bodyH * 0.7, d.bodyD * 0.62, 0, d.bodyH * 0.62, 0), hex: PALETTE.soldier.rifle },   // dark canopy
    { geo: box(d.bodyW * 1.04, 0.03, 0.08, 0, d.bodyH / 2 + 0.01, d.bodyD / 2 - 0.06), hex: PALETTE.ui.primary },     // rear stripe (chase camera)
    { geo: box(0.08, 0.06, d.gunL, 0, -d.bodyH / 2 - 0.04, -d.bodyD / 2 - d.gunL / 2 + 0.08), hex: PALETTE.soldier.rifle },
    { geo: box(0.16, 0.1, 0.16, 0, -d.bodyH / 2 - 0.04, -d.bodyD / 2 + 0.06), hex: PALETTE.soldier.rifle },          // gun mount
  ];
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2;
    entries.push({ geo: box(d.armL, 0.06, 0.09, Math.cos(a) * d.armL / 2, 0, Math.sin(a) * d.armL / 2, 0, -a, 0), hex: c.drone });
    entries.push({ geo: cyl(0.075, 0.075, 0.12, 8, Math.cos(a) * d.armL, 0.04, Math.sin(a) * d.armL), hex: PALETTE.soldier.rifle });   // motor pods
  }
  return mergeProps(entries, 'drone');
}

/** Drone rotor discs: four flat blurred-rotor discs over the motor pods (rotationally symmetric, so they read as spinning). */
function buildDroneDiscs() {
  const d = DIMS.drone;
  const geos = [];
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2;
    geos.push(new CylinderGeometry(d.rotorR * DIMS.troopExtras.discR, d.rotorR * DIMS.troopExtras.discR, 0.01, 18).translate(Math.cos(a) * d.armL, 0, Math.sin(a) * d.armL));
  }
  return mergeAll(geos, 'droneDiscs');
}

/** Hero sniper's perch: a wooden pallet under a TROOPS.sniper.crateH ammo crate with dark bands (feet at y = 0). */
function buildSniperCrate() {
  const h = TROOPS.sniper.crateH;
  const p = DIMS.troopExtras.palletH;
  const cw = DIMS.troopExtras.crateW, pw = DIMS.troopExtras.palletW;
  const body = PALETTE.props.sandbag[1];
  const band = PALETTE.props.rust;
  const entries = [
    { geo: box(pw, p * 0.35, pw, 0, p * 0.825, 0), hex: PALETTE.props.tree },                     // pallet deck
    { geo: box(cw, h, cw, 0, p + h / 2, 0), hex: body },
    { geo: box(cw + 0.02, 0.05, cw + 0.02, 0, p + h - 0.06, 0), hex: band },                       // lid band
    { geo: box(cw + 0.02, 0.05, cw + 0.02, 0, p + 0.08, 0), hex: band },                           // base band
    { geo: box(cw * 0.55, 0.02, cw * 0.33, 0, p + h + 0.005, cw * 0.25), hex: PALETTE.ui.primary }, // stencil plate (seen from above)
  ];
  for (let i = -1; i <= 1; i++) entries.push({ geo: box(0.1, p * 0.65, pw, i * pw * 0.41, p * 0.325, 0), hex: PALETTE.props.tree });   // pallet runners
  return mergeProps(entries, 'sniperCrate');
}

/** Sniper scope glints (one glow mesh in body space): objective, eyepiece and a strip along the scope top. */
function buildSniperLens() {
  const r = DIMS.rifle;
  const y = r.y + r.recvH / 2 + r.scopeS / 2 + 0.01, z = r.recvZ - 0.02;
  return mergeAll([
    box(r.scopeS * 1.15, r.scopeS * 1.15, 0.012, r.x, y, z - r.scopeL / 2 - 0.006),
    box(r.scopeS * 1.05, r.scopeS * 1.05, 0.012, r.x, y, z + r.scopeL / 2 + 0.006),
    box(r.scopeS * 0.4, 0.008, r.scopeL * 0.8, r.x, y + r.scopeS / 2 + 0.004, z),
  ], 'sniperLens');
}

/** Medic crosses (one glow mesh in body space): flat on the helmet top and the pack top (read from above) and on the pack back. */
function buildMedicCrosses() {
  const d = DIMS.soldier;
  const top = d.hipY + d.torsoH;
  const headY = top + d.neckGap + d.headS / 2;
  const helmTop = headY + 0.02 + d.helmetR + 0.004;
  const packY = top - d.pack.h / 2 - 0.04, packZ = d.torsoD / 2 + d.pack.d / 2 - 0.01;
  const geos = [
    box(0.17, 0.014, 0.055, 0, helmTop, 0.005), box(0.055, 0.014, 0.17, 0, helmTop, 0.005),
    box(0.17, 0.014, 0.055, 0, packY + d.pack.h / 2 + 0.008, packZ), box(0.055, 0.014, 0.17, 0, packY + d.pack.h / 2 + 0.008, packZ),
    box(0.17, 0.055, 0.014, 0, packY, packZ + d.pack.d / 2 + 0.008), box(0.055, 0.17, 0.014, 0, packY, packZ + d.pack.d / 2 + 0.008),
  ];
  return mergeAll(geos, 'medicCross');
}

/** Builds every non-character geometry into `geo` (called once by ModelLibrary.init). */
/**
 * 1.5.0 (P3): an escort survivor (models.registerClass's 'survivor' in the design), ≈ 1.6 m, ≈ 150 tris: an upright civilian, no helmet,
 * no rifle; the white shirt takes the instance tint (ESCORT.bed.palette), the arms hang for the class's waving swing.
 */
function survivorParts() {
  const d = DIMS.survivor, c = ESCORT.look.survivor;
  const parts = [];
  const legTop = d.legLen;
  for (let s = -1; s <= 1; s += 2) {
    const part = s < 0 ? PART.LEG_L : PART.LEG_R;
    const piv = [s * d.hipHalf, legTop, 0];
    parts.push(P(box(d.legW, d.legLen, d.legD, s * d.hipHalf, d.legLen / 2, 0), part, piv, c.legs));
    parts.push(P(box(d.legW + 0.02, 0.08, d.legD + 0.08, s * d.hipHalf, 0.04, -0.03), part, piv, c.shoes));
  }
  const torsoPiv = [0, legTop, 0];
  parts.push(P(box(d.torsoW, d.torsoH, d.torsoD, 0, legTop + d.torsoH / 2, 0), PART.TORSO, torsoPiv, c.shirt));
  const top = legTop + d.torsoH;
  for (let s = -1; s <= 1; s += 2) {
    const part = s < 0 ? PART.ARM_L : PART.ARM_R;
    const px = s * d.shoulderHalf;
    const piv = [px, top - 0.05, 0];
    parts.push(P(box(d.armW, d.armLen - 0.1, d.armD, px, top - 0.05 - (d.armLen - 0.1) / 2, 0), part, piv, c.shirt));
    parts.push(P(box(0.1, 0.1, 0.1, px, top - 0.05 - d.armLen + 0.05, 0), part, piv, c.skin));
  }
  const headPiv = [0, top, 0];
  const headY = top + d.headH / 2 + 0.03;
  parts.push(P(box(d.headW, d.headH, d.headD, 0, headY, 0), PART.HEAD, headPiv, c.skin));
  parts.push(P(box(d.headW + 0.03, 0.07, d.headD + 0.03, 0, headY + d.headH / 2, 0.01), PART.HEAD, headPiv, c.hair));
  return parts;
}

/** 1.5.0 (P3): the rescue truck's body (ESCORT.truck footprint, centred, nose at −Z): white open-bed pickup with a green stripe and a
 *  green cross on the cab roof, dark glass, bed rails, tailgate, tail lights; wheels, head lights and blinkers are separate meshes. */
function buildTruckBody() {
  const T = ESCORT.truck, k = ESCORT.look.truck;
  const L = T.length, W = T.halfW * 2, nose = -L / 2, cabZ = nose + T.cabL / 2, bedL = L - T.cabL - 0.15, bedZ = L / 2 - bedL / 2;
  const by = T.bedY, cabTop = 2.0;
  const e = [
    { geo: box(W * 0.95, 0.32, L * 0.96, 0, 0.6, 0), hex: k.chassis },
    { geo: box(W, cabTop - 0.75, T.cabL, 0, 0.75 + (cabTop - 0.75) / 2, cabZ), hex: k.body },
    { geo: box(W * 0.9, 0.5, 0.06, 0, cabTop - 0.42, nose - 0.01), hex: k.glass },               // windshield
    { geo: box(W + 0.02, 0.42, T.cabL * 0.6, 0, cabTop - 0.45, cabZ + 0.1), hex: k.glass },      // side windows
    { geo: box(W + 0.03, 0.12, T.cabL, 0, 1.05, cabZ), hex: k.stripe },
    { geo: box(0.95, 0.04, 0.28, 0, cabTop + 0.02, cabZ), hex: k.stripe },                      // the roof cross
    { geo: box(0.28, 0.04, 0.95, 0, cabTop + 0.02, cabZ), hex: k.stripe },
    { geo: box(W * 0.8, 0.3, 0.06, 0, 0.82, nose - 0.04), hex: k.chassis },                     // grille
    { geo: box(W + 0.06, 0.2, 0.18, 0, 0.5, nose - 0.08), hex: k.bumper },
    { geo: box(W + 0.06, 0.2, 0.18, 0, 0.5, L / 2 + 0.06), hex: k.bumper },
    { geo: box(W, 0.1, bedL, 0, by - 0.05, bedZ), hex: k.bed },                                 // bed floor
    { geo: box(W, 0.45, 0.08, 0, by + 0.22, L / 2 - 0.04), hex: k.body },                       // tailgate
    { geo: box(W * 0.9, 0.08, 0.1, 0, by + 0.44, L / 2 - 0.04), hex: k.stripe },
    { geo: box(0.22, 0.12, 0.05, -W * 0.38, by + 0.1, L / 2 + 0.01), hex: k.tail },
    { geo: box(0.22, 0.12, 0.05, W * 0.38, by + 0.1, L / 2 + 0.01), hex: k.tail },
  ];
  for (let s = -1; s <= 1; s += 2) {
    e.push({ geo: box(0.08, 0.45, bedL, s * (W / 2 - 0.04), by + 0.22, bedZ), hex: k.body });      // bed rail
    e.push({ geo: box(0.1, 0.06, bedL, s * (W / 2 - 0.04), by + 0.46, bedZ), hex: k.stripe });
    for (let i = 0; i < 3; i++) e.push({ geo: box(0.1, 0.5, 0.08, s * (W / 2 - 0.04), by + 0.25, bedZ - bedL / 2 + 0.1 + i * (bedL - 0.2) / 2), hex: k.bumper });
    e.push({ geo: box(0.3, 0.2, 1.1, s * (W / 2 + 0.02), 0.62, cabZ + 0.05), hex: k.chassis });    // wheel arches
    e.push({ geo: box(0.3, 0.2, 1.1, s * (W / 2 + 0.02), 0.62, bedZ + 0.4), hex: k.chassis });
  }
  return mergeProps(e, 'escortTruck');
}

/** 1.5.0 (P3): the truck's four wheels in one mesh. */
function buildTruckWheels() {
  const T = ESCORT.truck, k = ESCORT.look.truck, r = 0.45, w = 0.32, x = T.halfW - w / 2 + 0.02;
  const e = [];
  for (let s = -1; s <= 1; s += 2) {
    for (let j = -1; j <= 1; j += 2) {
      const z = j < 0 ? -T.length / 2 + T.cabL / 2 + 0.05 : T.length / 2 - T.cabL * 0.75 + 0.4;
      e.push({ geo: cyl(r, r, w, 12, s * x, r, z, 0, 0, Math.PI / 2), hex: PALETTE.props.tyre });
      e.push({ geo: cyl(r * 0.5, r * 0.5, w + 0.04, 6, s * x, r, z, 0, 0, Math.PI / 2), hex: k.bumper });
    }
  }
  return mergeProps(e, 'escortWheels');
}

/** 1.5.0 (P3): a plate (one per climber slot: thin in x, along the rail) with its rivets. */
function buildEscortPlate() {
  const k = ESCORT.look.plate, e = [{ geo: box(0.06, 0.6, 1.4, 0, 0, 0), hex: k.sheet }];
  for (let i = -1; i <= 1; i += 2) for (let j = -1; j <= 1; j += 2) e.push({ geo: box(0.08, 0.07, 0.07, 0, i * 0.22, j * 0.6), hex: k.rivet });
  return mergeProps(e, 'escortPlate');
}

/** 1.5.0 (P3): the checkpoint post (origin on the road edge's ground): sandbags, a flag on a pole, a floodlight. */
function buildEscortCheckpoint() {
  const k = ESCORT.look.props, e = [];
  for (let i = 0; i < 3; i++) e.push({ geo: box(1.6 - i * 0.3, 0.32, 0.6, 0, 0.16 + i * 0.3, 0), hex: i & 1 ? k.bag2 : k.bag });
  e.push({ geo: cyl(0.05, 0.05, 3.6, 6, 0.5, 1.8, 0), hex: k.pole });
  e.push({ geo: box(0.04, 0.6, 0.9, 0.5, 3.25, -0.45), hex: k.flag });
  e.push({ geo: cyl(0.06, 0.06, 2.6, 6, -0.6, 1.3, 0.2), hex: k.pole });
  e.push({ geo: box(0.4, 0.3, 0.25, -0.6, 2.7, 0.1, 0.4), hex: k.lamp });
  return mergeProps(e, 'escortCheckpoint');
}

/** 1.5.0 (P3): the safe zone across the road (origin at its centre line): two barricade walls past the road edges, posts, an open
 *  gate's frame with a green banner bar, two floodlights. */
function buildEscortSafe() {
  const k = ESCORT.look.props, e = [];
  for (let s = -1; s <= 1; s += 2) {
    e.push({ geo: box(3.2, 1.6, 0.5, s * 6.2, 0.8, 0), hex: k.wall });
    e.push({ geo: box(3.2, 0.16, 0.56, s * 6.2, 1.6, 0), hex: k.flag });
    e.push({ geo: box(0.5, 4.6, 0.5, s * 4.4, 2.3, 0), hex: k.wall });
    e.push({ geo: cyl(0.06, 0.06, 3.0, 6, s * 5.4, 1.5 + 1.6, 0), hex: k.pole });
    e.push({ geo: box(0.5, 0.35, 0.3, s * 5.4, 4.6 + 0.2, 0, 0.5), hex: k.lamp });
    e.push({ geo: box(1.2, 1.2, 0.4, s * 3.8, 0.6, 0.6), hex: k.bag });
  }
  e.push({ geo: box(9.3, 0.6, 0.3, 0, 4.35, 0), hex: k.flag });
  e.push({ geo: box(9.3, 0.12, 0.34, 0, 4.0, 0), hex: k.wall });
  return mergeProps(e, 'escortSafe');
}

function buildStaticGeometries(geo) {
  const panel = GATE_RULES.panel;
  geo.gateFrame = buildGateFrame();
  geo.gatePanel = new PlaneGeometry(panel.w, panel.h);                                 // centre origin; gates place it at bottom + h/2
  geo.crate = buildCrate();
  geo.coin = buildCoin();
  geo.rocket = buildRocket();
  geo.glob = buildAcidBall(ZOMBIES.common.globRadius);
  geo.shard = new BoxGeometry(DIMS.shard.w, DIMS.shard.h, DIMS.shard.d);
  geo.tracer = new BoxGeometry(DIMS.tracerThickness, DIMS.tracerThickness, FIRE.tracerLength);   // long axis Z
  geo.muzzle = new PlaneGeometry(FIRE.muzzleFlash.size, FIRE.muzzleFlash.size);       // faces +Z
  geo.quad = new PlaneGeometry(1, 1);
  geo.barricade = buildBarricade();
  geo.sandbags = buildSandbags();
  geo.car = buildCar(PALETTE.props.car[2], PALETTE.props.rust);
  geo.thrownCar = buildCar(PALETTE.props.barricadeWhite, PALETTE.props.car[1], true).translate(0, -BOSSES.car.restY, 0);   // turns about its middle
  geo.building = buildBuilding();
  geo.tree = buildTree();
  geo.rubble = buildRubble();
  geo.smoke = colorize(new PlaneGeometry(DIMS.props.smoke.w, DIMS.props.smoke.h).translate(0, DIMS.props.smoke.h / 2, 0), PALETTE.props.smoke[0]);
  geo.lamppost = buildLamppost();
  geo.blobDisc = new CircleGeometry(RENDER.blobShadow.radius, 12).rotateX(-Math.PI / 2);   // lies flat, facing up
  geo.apc = buildApcBody();
  geo.drone = buildDroneBody();
  // extras used by buildTroopMesh (CHR-6: merged so a troop costs 2–4 draw calls)
  geo.apcWheels = buildApcWheels();
  geo.apcLight = buildApcLights();
  geo.droneDiscs = buildDroneDiscs();
  geo.droneLed = new BoxGeometry(0.12, 0.05, 0.12);
  geo.sniperCrate = buildSniperCrate();
  geo.escortTruck = buildTruckBody();                    // 1.5.0 (P3): the escort's truck, plates and props (≈ 1 KB of geometry)
  geo.escortWheels = buildTruckWheels();
  geo.escortPlate = buildEscortPlate();
  geo.escortCheckpoint = buildEscortCheckpoint();
  geo.escortSafe = buildEscortSafe();
  geo.sniperLens = buildSniperLens();
  geo.medicCross = buildMedicCrosses();
  geo.troopRing = new RingGeometry(DIMS.troopExtras.ringIn, DIMS.troopExtras.ringOut, 28).rotateX(-Math.PI / 2);
  geo.marker = new BoxGeometry(DIMS.marker, DIMS.marker, DIMS.marker);
  for (const k in geo) {
    const g = geo[k];
    if (!g.name) g.name = k;
    if (g.userData.tris === undefined) g.userData.tris = g.index ? g.index.count / 3 : g.attributes.position.count / 3;
    if (!g.boundingSphere) g.computeBoundingSphere();
  }
}

// ---------------------------------------------------------------------------------------------
// District prop kinds (docs/DISTRICTS.md §7; round 5). Environment-prop convention, NOT the models prop
// convention above: merged, indexed primitives carrying position / normal / uv (kept, unused) / color (linear,
// itemSize 3) and nothing else; feet at y = 0, origin at the footprint centre; chain / scatter kinds run their long
// axis along local x, cars-placer kinds along local z (nose −z); "front" is +z. Kinds shown on the two emissive
// environment slots (barricade, lamppost) encode emissive radiance as colour excess over 1.0 (1 + lin(hex) × gain),
// gated per instance by the slot's iEmit (environment.js LAMP_* chunks). Every colour comes from
// DISTRICT_PROPS[kind].colors (or PALETTE for the frozen car's base car parts); shape constants are commented as such.
// environment.js adopts these lazily (view geometries sharing these BufferAttributes; never mutated).
// ---------------------------------------------------------------------------------------------

const DP = DISTRICT_PROPS;
const NEAR_WHITE = 0.95;               // body brightness of instance-painted kinds (the cars rule: instanceColor = paint)

/** [r, g, b] linear of an sRGB hex × k. */
function lin3(hex, k = 1) {
  _color.setHex(hex);
  return [_color.r * k, _color.g * k, _color.b * k];
}

/** [r, g, b] emissive encoding: 1 + linear(hex) × gain (excess over 1.0 = radiance; environment LAMP_VERT_MAIN). */
function emis3(hex, gain) {
  _color.setHex(hex);
  return [1 + _color.r * gain, 1 + _color.g * gain, 1 + _color.b * gain];
}

/** Linear mix of two [r, g, b] triples. */
function mix3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

/** Gives a non-indexed primitive (Polyhedron / Extrude) a sequential index so every part of a kind is indexed (merge parity). */
function indexed(geo) {
  if (geo.index) return geo;
  const n = geo.attributes.position.count;
  const idx = n > 65535 ? new Uint32Array(n) : new Uint16Array(n);
  for (let i = 0; i < n; i++) idx[i] = i;
  geo.setIndex(new BufferAttribute(idx, 1));
  return geo;
}

/** Per-vertex colour from fn(x, y, z, nx, ny, nz) → [r, g, b] (linear). */
function colorBy(geo, fn) {
  const p = geo.attributes.position, nrm = geo.attributes.normal;
  const n = p.count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const c = fn(p.getX(i), p.getY(i), p.getZ(i), nrm.getX(i), nrm.getY(i), nrm.getZ(i));
    a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2];
  }
  geo.setAttribute('color', new Float32BufferAttribute(a, 3));
  return geo;
}

/** Deterministic position hash in [0, 1) (shape detail only; never Math.random, ARCH §14). */
function hash3(x, y, z) {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

/** Merges district-kind parts. Entry: { geo, rgb: [r, g, b] (linear, may exceed 1) } | { geo, hex, k? } | { geo, fn }. */
function mergeKind(entries, label) {
  const geos = new Array(entries.length);
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    const g = indexed(e.geo);
    if (e.fn) colorBy(g, e.fn);
    else {
      const c = e.rgb || lin3(e.hex, e.k === undefined ? 1 : e.k);
      colorBy(g, () => c);
    }
    geos[i] = g;
  }
  return mergeAll(geos, label);
}

/** Flat irregular disc (radii rx × rz, `seg` segments, fixed-seed radius jitter ±jit) lying at height y, facing up. */
function blobDisc(rx, rz, seg, jit, y, rng) {
  const g = new CircleGeometry(1, seg);
  const p = g.attributes.position;
  for (let i = 1; i < p.count; i++) {                       // vertex 0 is the centre
    const k = 1 + (rng.next() * 2 - 1) * jit;
    p.setXY(i, p.getX(i) * rx * k, p.getY(i) * rz * k);
  }
  g.rotateX(-Math.PI / 2);
  g.translate(0, y, 0);
  return g;
}

/** Overcast: F-shape concrete highway barrier, 3.0 (x) × 1.07 × 0.6 m; worn white band, stains, 3 amber studs per face. */
function buildBarrier() {
  const K = DP.barrier, C = K.colors;
  const L = 3.0;                                            // shape: length along x
  // F-shape half profile (|z| at height y): footing, lower slope, steep upper slope, chamfered top
  const prof = [[0.30, 0], [0.30, 0.075], [0.205, 0.33], [0.125, 1.0], [0.09, 1.07]];
  const sh = new Shape();
  sh.moveTo(-prof[0][0], 0);
  for (let i = 0; i < prof.length; i++) sh.lineTo(prof[i][0], prof[i][1]);
  for (let i = prof.length - 1; i >= 1; i--) sh.lineTo(-prof[i][0], prof[i][1]);
  sh.closePath();
  const body = new ExtrudeGeometry(sh, { depth: L, bevelEnabled: false, steps: 1, curveSegments: 1 });
  body.translate(0, 0, -L / 2);
  body.rotateY(Math.PI / 2);                                // extrusion → local x; profile → local z
  const slope1 = Math.atan2(0.095, 0.255), slope2 = Math.atan2(0.08, 0.67);
  const zAt = (y) => (y < 0.33 ? 0.30 - 0.095 * (y - 0.075) / 0.255 : 0.205 - 0.08 * (y - 0.33) / 0.67);
  const entries = [
    { geo: body, hex: C.concrete },
    { geo: box(L + 0.004, 0.13, 2 * zAt(0.82) + 0.012, 0, 0.885, 0), hex: C.stripe, k: 0.92 },                    // worn white band
    { geo: box(0.7, 0.07, 0.612, -0.6, 0.035, 0), hex: C.stain },                                                  // footing grime
    { geo: box(0.55, 0.05, 0.612, 0.9, 0.03, 0), hex: C.stain, k: 0.9 },
  ];
  const stains = [[-1.05, 0.2, 1, 0.55], [0.35, 0.16, -1, 0.4], [1.15, 0.24, 1, 0.3]];   // shape: x, y, face, width
  for (let i = 0; i < stains.length; i++) {
    const s = stains[i];
    entries.push({ geo: box(s[3], 0.14, 0.012, s[0], s[1], s[2] * (zAt(s[1]) + 0.004), -s[2] * slope1), hex: C.stain });
  }
  const studY = 0.62;
  for (let f = -1; f <= 1; f += 2) {
    for (let j = -1; j <= 1; j++) {
      entries.push({ geo: box(0.1, 0.06, 0.03, j * 1.0, studY, f * (zAt(studY) + 0.006), -f * slope2), rgb: emis3(C.reflector, K.emissive) });
    }
  }
  return mergeKind(entries, 'barrier');
}

/** Overcast: 3 traffic cones (2 white bands, black square bases) and an orange drum (2 bands), within r 0.8 m. */
function buildCones() {
  const C = DP.cones.colors;
  const entries = [];
  const cones = [[-0.42, 0.28, 0], [0.28, 0.42, 0], [0.02, -0.36, 1]];   // shape: x, z, tipped
  for (let i = 0; i < cones.length; i++) {
    const [x, z, tipped] = cones[i];
    const parts = [
      { geo: cyl(0.03, 0.17, 0.7, 10, 0, 0.39, 0, 0, 0, 0, true), hex: C.cone },
      { geo: cyl(0.125, 0.14, 0.09, 10, 0, 0.3, 0, 0, 0, 0, true), hex: C.band },
      { geo: cyl(0.085, 0.1, 0.07, 10, 0, 0.5, 0, 0, 0, 0, true), hex: C.band },
      { geo: box(0.4, 0.04, 0.4, 0, 0.02, 0), hex: C.base },
    ];
    for (let p = 0; p < parts.length; p++) {
      const g = parts[p].geo;
      if (tipped) { g.translate(0, -0.2, 0); g.rotateZ(Math.PI / 2 - 0.12); g.translate(0, 0.2, 0); }   // knocked over, lying on its base edge
      g.rotateY(i * 1.3);
      g.translate(x, 0, z);
      entries.push(parts[p]);
    }
  }
  const dx = 0.46, dz = -0.12;                                            // drum
  entries.push({ geo: cyl(0.29, 0.29, 0.9, 10, dx, 0.45, dz), hex: C.drum });
  entries.push({ geo: cyl(0.295, 0.295, 0.1, 10, dx, 0.58, dz, 0, 0, 0, true), hex: C.band });
  entries.push({ geo: cyl(0.295, 0.295, 0.1, 10, dx, 0.78, dz, 0, 0, 0, true), hex: C.band });
  return mergeKind(entries, 'cones');
}

/** Overcast: roadside billboard 6.8 × 9.6 m, board facing +z, two I-beam posts, catwalk with railing, faded panels. */
function buildBillboard() {
  const C = DP.billboard.colors;
  const entries = [];
  for (let s = -1; s <= 1; s += 2) {                                      // I-beam posts at x ±2.2 up to 6.3 m
    entries.push({ geo: box(0.08, 6.3, 0.3, s * 2.2, 3.15, -0.2), hex: C.post });
    entries.push({ geo: box(0.32, 6.3, 0.06, s * 2.2, 3.15, -0.05), hex: C.post });
    entries.push({ geo: box(0.32, 6.3, 0.06, s * 2.2, 3.15, -0.35), hex: C.post, k: 0.85 });
    entries.push({ geo: box(0.08, 0.08, 1.2, s * 2.2, 5.2, -0.72, -0.75), hex: C.frame });   // back brace (depth ≤ 1.2 m)
  }
  entries.push({ geo: box(6.6, 0.08, 0.9, 0, 6.2, 0.55), hex: C.frame });                    // catwalk
  entries.push({ geo: box(6.6, 0.05, 0.05, 0, 6.95, 0.98), hex: C.frame });                  // railing
  for (let j = -1; j <= 1; j++) entries.push({ geo: box(0.05, 0.75, 0.05, j * 3.2, 6.58, 0.98), hex: C.frame });
  entries.push({ geo: box(6.8, 3.2, 0.25, 0, 8.0, 0), hex: C.frame });                       // board 6.4–9.6 m
  entries.push({ geo: box(6.6, 3.0, 0.02, 0, 8.0, 0.135), hex: C.faded });                   // pale margin
  const blocks = [[-3.2, -1.2, 0], [-1.05, 1.3, 1], [1.45, 3.2, 2]];                           // shape: x from, x to, panel colour
  for (let i = 0; i < blocks.length; i++) {
    const [a, b, c] = blocks[i];
    const h = i === 1 ? 2.2 : 2.6;
    entries.push({ geo: box(b - a, h, 0.02, (a + b) / 2, 8.0 + (i === 1 ? 0.25 : 0), 0.15), hex: C.panel[c] });
  }
  return mergeKind(entries, 'billboard');
}

/** Overcast: box truck 8.8 (z, nose −z) × 2.5 × 3.2 m; cab and box near-white (the cars placer paints them per instance). */
function buildTruck() {
  const C = DP.truck.colors;
  const W = [NEAR_WHITE, NEAR_WHITE, NEAR_WHITE];
  const wr = 0.5;                                                           // shape: wheel radius
  const entries = [
    { geo: box(2.4, 2.25, 2.0, 0, 0.55 + 1.125, -3.4), rgb: W },            // cab, front face at z −4.4
    { geo: box(2.5, 2.5, 6.4, 0, 0.7 + 1.25, 1.2), rgb: W },                // box body to y 3.2, z −2.0 … 4.4
    { geo: box(2.0, 0.2, 0.1, 0, 3.0, -2.4), rgb: W },                      // cab roof deflector lip
    { geo: box(2.1, 0.8, 0.04, 0, 2.25, -4.41), hex: C.glass },             // windscreen
    { geo: box(0.04, 0.6, 0.9, 1.21, 2.3, -3.6), hex: C.glass },            // side windows
    { geo: box(0.04, 0.6, 0.9, -1.21, 2.3, -3.6), hex: C.glass },
    { geo: box(1.7, 0.45, 0.04, 0, 1.05, -4.41), hex: C.chassis },          // grille
    { geo: box(2.3, 0.25, 0.22, 0, 0.62, -4.45), hex: C.chassis },          // bumper
    { geo: box(0.16, 0.22, 8.2, 0.55, 0.62, 0.1), hex: C.chassis },         // chassis rails
    { geo: box(0.16, 0.22, 8.2, -0.55, 0.62, 0.1), hex: C.chassis },
    { geo: box(0.03, 2.3, 0.02, 0, 1.95, 4.41), hex: C.chassis },           // rear door seam
    { geo: box(0.012, 1.1, 2.4, 1.256, 1.5, 2.0), hex: C.rust },            // rust streaks
    { geo: box(0.012, 0.7, 1.4, -1.256, 1.2, -0.6), hex: C.rust },
  ];
  const axles = [-3.0, 2.3, 3.45];                                          // front axle, rear tandem
  for (let a = 0; a < axles.length; a++) {
    for (let s = -1; s <= 1; s += 2) entries.push({ geo: cyl(wr, wr, 0.3, 10, s * 1.05, wr, axles[a], 0, 0, Math.PI / 2), hex: C.tyre });
  }
  return mergeKind(entries, 'truck');
}

/** Night City: neon blade sign 1.2 × 2.4 × 0.2 m (2.6–5.0 m up) on a pole; magenta border, cyan word strokes, amber arrow. */
function buildNeon() {
  const K = DP.neon, C = K.colors;
  const t = 0.08, d = 0.24, cy = 3.8;                                       // tube thickness; tubes span both faces (d > box depth)
  const [mag, cyan, amber] = C.tubes;
  const e = (hex) => emis3(hex, K.emissive);
  const entries = [
    { geo: cyl(0.05, 0.05, 5.3, 6, -0.72, 2.65, 0, 0, 0, 0, true), hex: C.pole },
    { geo: box(0.2, 0.2, 0.2, -0.72, 0.1, 0), hex: C.pole, k: 0.8 },        // pole foot
    { geo: box(0.2, 0.06, 0.06, -0.62, 4.75, 0), hex: C.pole },             // brackets
    { geo: box(0.2, 0.06, 0.06, -0.62, 2.85, 0), hex: C.pole },
    { geo: box(1.2, 2.4, 0.2, 0, cy, 0), hex: C.box },                      // sign box 2.6 … 5.0 m
    // magenta border
    { geo: box(1.04, t, d, 0, cy + 1.08, 0), rgb: e(mag) },
    { geo: box(1.04, t, d, 0, cy - 1.08, 0), rgb: e(mag) },
    { geo: box(t, 2.16, d, 0.49, cy, 0), rgb: e(mag) },
    { geo: box(t, 2.16, d, -0.49, cy, 0), rgb: e(mag) },
  ];
  const strokes = [[0.62, 0.72], [0.46, 0.42], [0.66, 0.12], [0.38, -0.18]];   // shape: width, y offset (word strokes)
  for (let i = 0; i < strokes.length; i++) entries.push({ geo: box(strokes[i][0], t, d, (i % 2 ? -0.08 : 0.04), cy + strokes[i][1], 0), rgb: e(cyan) });
  entries.push({ geo: box(0.34, t, d, -0.06, cy - 0.62, 0, 0, 0, 0.6), rgb: e(amber) });     // arrow chevron (points down)
  entries.push({ geo: box(0.34, t, d, 0.18, cy - 0.62, 0, 0, 0, -0.6), rgb: e(amber) });
  return mergeKind(entries, 'neon');
}

/** Toxic: chemical drums (3 upright + 1 tipped) over an irregular glowing ooze puddle, within r 0.9 m. */
function buildBarrel() {
  const K = DP.barrel, C = K.colors;
  const ooze = emis3(C.ooze, K.emissive);
  const rng = new Rng(hashString('models.barrel'));
  const entries = [{ geo: blobDisc(0.78, 0.72, 12, 0.11, 0.012, rng), rgb: ooze }];
  const drums = [[-0.34, -0.22], [0.26, -0.34], [-0.44, 0.38]];            // shape: upright drum centres (all inside r 0.9)
  const r = 0.29, h = 0.88;
  for (let i = 0; i < drums.length; i++) {
    const [x, z] = drums[i];
    entries.push({ geo: cyl(r, r, h, 10, x, h / 2, z), hex: C.drum[i % C.drum.length] });
    entries.push({ geo: cyl(r + 0.006, r + 0.006, 0.05, 10, x, h * 0.3, z, 0, 0, 0, true), hex: C.band });
    entries.push({ geo: cyl(r + 0.006, r + 0.006, 0.05, 10, x, h * 0.72, z, 0, 0, 0, true), hex: C.band });
    const a = i * 2.1 + 0.4;                                                // hazard label facing outward
    entries.push({ geo: box(0.2, 0.2, 0.02, x + Math.sin(a) * (r + 0.005), h * 0.5, z + Math.cos(a) * (r + 0.005), 0, a, 0), hex: C.hazard });
  }
  // tipped drum (axis along local x, lid at +x), leaning on the two front drums, turned 45° and leaking from its lid
  const tipped = [
    { geo: cyl(r, r, h, 10, 0, 0, 0, 0, 0, Math.PI / 2), hex: C.drum[1] },
    { geo: cyl(r + 0.006, r + 0.006, 0.05, 10, -0.12, 0, 0, 0, 0, Math.PI / 2, true), hex: C.band, k: 0.9 },
    { geo: box(0.03, 0.2, 0.16, h / 2 + 0.01, -0.02, 0), rgb: ooze },       // drip down the lid
  ];
  for (let i = 0; i < tipped.length; i++) {
    tipped[i].geo.rotateY(Math.PI / 4);
    tipped[i].geo.translate(0.3, r, 0.3);
    entries.push(tipped[i]);
  }
  return mergeKind(entries, 'barrel');
}

/** Toxic: ISO shipping container 6.06 (x) × 2.59 × 2.44 m; body near-white 0.9 (instance paint), ribs 0.75, doors at +x. */
function buildContainer() {
  const C = DP.container.colors;
  const L = 6.06, H = 2.59, D = 2.44;
  const body = 0.9, rib = 0.75;                                             // vertex brightness (× instance paint)
  const entries = [
    { geo: box(L - 0.04, H - 0.04, D, 0, H / 2, 0), rgb: [body, body, body] },
    { geo: box(0.03, H - 0.2, D * 0.46, L / 2 - 0.005, H / 2, D * 0.24), hex: C.door },     // door leaves
    { geo: box(0.03, H - 0.2, D * 0.46, L / 2 - 0.005, H / 2, -D * 0.24), hex: C.door, k: 0.9 },
    { geo: box(0.05, H - 0.3, 0.05, L / 2 + 0.01, H / 2, D * 0.1), hex: C.rib },            // locking bars
    { geo: box(0.05, H - 0.3, 0.05, L / 2 + 0.01, H / 2, -D * 0.1), hex: C.rib },
    { geo: box(L, 0.12, D + 0.02, 0, 0.06, 0), hex: C.rib },                                // bottom rails
    { geo: box(L, 0.08, D + 0.02, 0, H - 0.04, 0), hex: C.rib, k: 1.2 },                    // top rails
  ];
  for (let i = 0; i < 10; i++) {                                            // 10 ribs per long side (one box through both faces)
    const x = -L / 2 + 0.45 + i * ((L - 0.9) / 9);
    entries.push({ geo: box(0.12, H - 0.24, D + 0.03, x, H / 2, 0), rgb: [rib, rib, rib] });
  }
  return mergeKind(entries, 'container');
}

/** Toxic: tapered brick smokestack r 1.1 → 0.8, top y 20.5 m, white / red bands, dark cap ring, side ladder, plinth. */
function buildSmokestack() {
  const C = DP.smokestack.colors;
  const top = DP.smokestack.smokeY, base = 1.2;                             // the plume anchors at smokeY
  const r0 = 1.1, r1 = 0.8;
  const rAt = (y) => r0 + (r1 - r0) * (y - base) / (top - base);
  const entries = [
    { geo: box(2.8, base, 2.8, 0, base / 2, 0), hex: C.ladder, k: 0.9 },                    // plinth
    { geo: cyl(r1, r0, top - base, 10, 0, (top + base) / 2, 0), hex: C.brick },
    { geo: cyl(rAt(17.2) + 0.03, rAt(16.4) + 0.03, 0.8, 10, 0, 16.8, 0, 0, 0, 0, true), hex: C.band[0] },
    { geo: cyl(rAt(18.4) + 0.03, rAt(17.6) + 0.03, 0.8, 10, 0, 18.0, 0, 0, 0, 0, true), hex: C.band[1] },
    { geo: cyl(rAt(19.6) + 0.03, rAt(18.8) + 0.03, 0.8, 10, 0, 19.2, 0, 0, 0, 0, true), hex: C.band[0] },
    { geo: cyl(r1 + 0.12, r1 + 0.12, 0.5, 10, 0, top - 0.25, 0), hex: C.cap },             // cap ring (dark top)
  ];
  const lx0 = rAt(base) + 0.12, lx1 = rAt(top) + 0.12;                       // ladder on the +x side, following the taper
  const lean = Math.atan2(lx0 - lx1, top - base);
  for (let s = -1; s <= 1; s += 2) entries.push({ geo: box(0.05, top - base, 0.05, (lx0 + lx1) / 2, (top + base) / 2, s * 0.2, 0, 0, lean), hex: C.ladder });
  for (let j = 0; j < 6; j++) {
    const y = base + 1.5 + j * 3.0;
    entries.push({ geo: box(0.04, 0.04, 0.4, rAt(y) + 0.12, y, 0), hex: C.ladder });
  }
  return mergeKind(entries, 'smokestack');
}

/** Toxic: pipe rack section 6.0 (x) × 2.3 × 1.0 m: two pipes on two H-supports, a valve wheel, rust; chains end to end. */
function buildPipe() {
  const C = DP.pipe.colors;
  const L = 6.0;
  const entries = [
    { geo: cyl(0.22, 0.22, L, 10, 0, 1.2, 0.18, 0, 0, Math.PI / 2), hex: C.pipe[0] },
    { geo: cyl(0.32, 0.32, L, 10, 0, 1.9, -0.12, 0, 0, Math.PI / 2), hex: C.pipe[1] },
    { geo: cyl(0.235, 0.235, 0.5, 10, 1.1, 1.2, 0.18, 0, 0, Math.PI / 2, true), hex: C.rust },   // rust collars
    { geo: cyl(0.335, 0.335, 0.7, 10, -1.6, 1.9, -0.12, 0, 0, Math.PI / 2, true), hex: C.rust },
    { geo: box(0.06, 0.32, 0.06, 0.6, 2.36, -0.12), hex: C.support },                            // valve stem + wheel
    { geo: cyl(0.22, 0.22, 0.05, 8, 0.6, 2.52, -0.12), hex: C.valve },
  ];
  for (let s = -1; s <= 1; s += 2) {                                         // H-supports at x ±2.4
    const x = s * 2.4;
    entries.push({ geo: box(0.14, 2.3, 0.14, x, 1.15, 0.4), hex: C.support });
    entries.push({ geo: box(0.14, 2.3, 0.14, x, 1.15, -0.4), hex: C.support });
    entries.push({ geo: box(0.12, 0.1, 0.94, x, 0.95, 0), hex: C.support });
    entries.push({ geo: box(0.12, 0.1, 0.94, x, 1.55, 0), hex: C.support });
  }
  return mergeKind(entries, 'pipe');
}

/** Toxic: flat glowing ooze puddle 1.6 × 1.2 m at y 0.012: dark rim blob + inner ooze blob (14 segments, fixed seed). */
function buildPuddle() {
  const K = DP.puddle, C = K.colors;
  const rng = new Rng(hashString('models.puddle'));
  return mergeKind([
    { geo: blobDisc(0.8, 0.6, 14, 0.14, 0.01, rng), hex: C.rim },
    { geo: blobDisc(0.6, 0.44, 14, 0.18, 0.014, rng), rgb: emis3(C.ooze, K.emissive) },
  ], 'puddle');
}

/** Ash: burning wreck 4.2 (z) × 1.8 × 1.3 m: charred shell, crushed roof, no glass, ember patches (final colours). */
function buildBurningWreck() {
  const K = DP.burningWreck, C = K.colors;
  const em = emis3(C.ember, K.emissive);
  const y0 = 0.3;                                                           // chassis clearance (tyres burnt away)
  const entries = [
    { geo: box(1.8, 0.5, 4.2, 0, y0 + 0.25, 0), hex: C.char },
    { geo: box(1.72, 0.1, 1.2, 0, y0 + 0.56, -1.45, 0.12, 0, 0.05), hex: C.char, k: 1.1 },        // buckled hood
    { geo: box(1.72, 0.1, 0.85, 0, y0 + 0.54, 1.64, -0.08), hex: C.char, k: 1.1 },               // trunk lid
    { geo: box(1.5, 0.42, 1.8, 0, y0 + 0.76, 0.12), hex: C.glass },                              // gutted cabin (holes)
    { geo: box(1.6, 0.08, 1.7, 0.05, y0 + 0.88, 0.15, 0.05, 0, -0.05), hex: C.char },            // crushed roof (top ≈ 1.3 m)
    { geo: box(1.88, 0.16, 0.14, 0, y0 + 0.1, -2.12), hex: C.rust },
    { geo: box(1.88, 0.16, 0.14, 0, y0 + 0.1, 2.12), hex: C.rust },
    { geo: box(0.012, 0.3, 1.4, 0.905, y0 + 0.28, 0.5), hex: C.rust },
    { geo: box(0.9, 0.012, 0.7, -0.25, y0 + 0.62, 1.6), hex: C.rust },
    // ember patches: sills, wheel wells, engine bay
    { geo: box(0.02, 0.07, 0.6, 0.91, y0 + 0.06, -0.4), rgb: em },
    { geo: box(0.02, 0.07, 0.5, -0.91, y0 + 0.06, 0.7), rgb: em },
    { geo: box(0.02, 0.12, 0.4, 0.91, y0 + 0.12, 1.36), rgb: em },
    { geo: box(0.02, 0.12, 0.4, -0.91, y0 + 0.12, -1.36), rgb: em },
    { geo: box(1.0, 0.03, 0.6, 0, y0 + 0.61, -1.5), rgb: em },
    { geo: box(0.6, 0.03, 0.5, 0.1, y0 + 0.56, 0.3), rgb: em },
  ];
  for (let sx = -1; sx <= 1; sx += 2) {
    for (let sz = -1; sz <= 1; sz += 2) entries.push({ geo: cyl(0.26, 0.26, 0.18, 8, sx * 0.82, 0.26, sz * 1.36, 0, 0, Math.PI / 2), hex: C.rust, k: 0.7 });
    entries.push({ geo: box(0.08, 0.44, 0.08, sx * 0.74, y0 + 0.74, -0.8), hex: C.char });       // pillars
    entries.push({ geo: box(0.08, 0.44, 0.08, sx * 0.74, y0 + 0.72, 1.0), hex: C.char });
  }
  return mergeKind(entries, 'burningWreck');
}

/** Ash: ash dune 8 (x) × 1.0 × 4.4 m: flattened half-ellipsoid + offset crest; sand → crest by height, ash patches low. */
function buildDune() {
  const C = DP.dune.colors;
  const sand = lin3(C.sand), crest = lin3(C.crest), ash = lin3(C.ash);
  const fn = (x, y, z) => {
    const t = clamp(y / 1.0, 0, 1);
    let c = mix3(sand, crest, t * t * (3 - 2 * t));
    const low = 1 - clamp(y / 0.3, 0, 1);
    const n = hash3(Math.floor(x * 1.3), 0, Math.floor(z * 1.3));
    if (n > 0.45) c = mix3(c, ash, low * 0.85);
    return c;
  };
  const main = new SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
  main.scale(4.0, 1.0, 2.2);
  main.computeVertexNormals();                                              // faceted (flat normals): the low-poly prop look
  const ridge = new SphereGeometry(1, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
  ridge.scale(2.6, 0.42, 0.75);
  ridge.translate(0.5, 0.56, -0.4);
  ridge.computeVertexNormals();
  return mergeKind([{ geo: main, fn }, { geo: ridge, fn }], 'dune');
}

/** Ash / Frozen: rock cluster within r 1.0 m: 3 faceted boulders + 2 stones (fixed-seed scale / rotation). */
function buildRock(kind = 'rock') {
  const C = DP[kind].colors;
  const rng = new Rng(hashString('models.rock'));
  const pieces = [[0.55, -0.3, 0.2], [0.45, 0.38, -0.15], [0.36, 0.0, -0.55], [0.15, 0.62, 0.48], [0.13, -0.7, -0.3]];   // shape: r, x, z
  const entries = [];
  for (let i = 0; i < pieces.length; i++) {
    const [r, x, z] = pieces[i];
    const g = new IcosahedronGeometry(r, 0);
    g.scale(rng.range(0.9, 1.3), rng.range(0.6, 0.85), rng.range(0.85, 1.15));
    g.rotateY(rng.range(0, Math.PI * 2));
    g.rotateX(rng.range(-0.25, 0.25));
    g.translate(x, r * 0.42, z);
    entries.push({ geo: g, hex: C.rock[i % C.rock.length], k: i < 3 ? 1 : 0.85 });
  }
  if (C.wood) {                                            // Low Tide Road: four old posts of a breakwater beside the rocks, wet at the foot
    const wood = lin3(C.wood), wet = lin3(C.wet);
    for (let i = 0; i < 4; i++) {
      const h = 1.1 + 0.35 * hash3(i, 1, 0);
      entries.push({ geo: cyl(0.11, 0.13, h, 6, -0.9 - i * 0.3 + i * 0.95, h / 2, 0.75, 0, 0, 0.1 - 0.2 * hash3(i, 2, 0)), fn: (x, y) => (y > 0.6 ? wood : wet) });
    }
  }
  return mergeKind(entries, 'rock');
}

/** Frozen: snowbank 4.5 (x) × 0.9 × 1.6 m: 3 overlapping half-ellipsoids; white tops, blue-grey flanks, slush at the base. */
function buildSnowbank() {
  const C = DP.snowbank.colors;
  const snow = lin3(C.snow), shade = lin3(C.shade), dirt = lin3(C.dirt);
  const fn = (x, y, z, nx, ny) => {
    let c = mix3(shade, snow, clamp((ny - 0.35) / 0.4, 0, 1));
    return y < 0.12 ? mix3(c, dirt, 1 - y / 0.12) : c;
  };
  const humps = [[-1.25, 1.1, 0.9, 0.78], [0.15, 1.35, 0.8, 0.8], [1.4, 0.95, 0.62, 0.66]];   // shape: x, rx, h, rz
  const entries = [];
  for (let i = 0; i < humps.length; i++) {
    const [x, rx, h, rz] = humps[i];
    const g = new SphereGeometry(1, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2);
    g.scale(rx, h, rz);
    g.translate(x, 0, (i - 1) * 0.06);
    entries.push({ geo: g, fn });
  }
  return mergeKind(entries, 'snowbank');
}

/** Frozen: the environment car's proportions (4.2 m, body near-white 0.95) with snow caps on roof / hood / trunk / bumpers and icicles. */
function buildFrozenCar() {
  const K = DP.frozenCar, C = K.colors, P = PALETTE.props;
  const W = [NEAR_WHITE, NEAR_WHITE, NEAR_WHITE];
  const wr = 0.33, y0 = wr - 0.02;                                          // same as environment.js buildCar
  const frostedGlass = mix3(lin3(P.glass), lin3(C.ice), 0.35);
  const entries = [
    { geo: box(1.8, 0.52, 4.2, 0, y0 + 0.26, 0), rgb: W },
    { geo: box(1.74, 0.12, 1.25, 0, y0 + 0.57, -1.42, 0.07, 0, 0.03), rgb: W },
    { geo: box(1.74, 0.1, 0.85, 0, y0 + 0.56, 1.64, -0.05), rgb: W },
    { geo: box(1.56, 0.47, 1.95, 0, y0 + 0.76, 0.12), rgb: frostedGlass },
    { geo: box(1.62, 0.07, 1.8, 0, y0 + 1.02, 0.14, 0.02, 0, -0.03), rgb: W },
    { geo: box(0.08, 0.46, 0.08, 0.76, y0 + 0.76, -0.82), rgb: W },
    { geo: box(0.08, 0.46, 0.08, -0.76, y0 + 0.76, -0.82), rgb: W },
    { geo: box(1.88, 0.18, 0.16, 0, y0 + 0.14, -2.12), hex: P.rust },
    { geo: box(1.88, 0.18, 0.16, 0, y0 + 0.14, 2.12), hex: P.rust },
    { geo: box(0.3, 0.1, 0.04, 0.6, y0 + 0.4, -2.11), hex: P.glass, k: 1.6 },
    { geo: box(0.3, 0.1, 0.04, -0.6, y0 + 0.4, -2.11), hex: P.glass, k: 1.6 },
    { geo: box(1.82, 0.04, 0.03, 0, y0 + 0.36, 0.1), hex: P.tyre },
    // snow caps (roof cap top 1.50 m ≤ the 1.52 m roof pose)
    { geo: box(1.5, 0.13, 1.66, 0, y0 + 1.1, 0.14, 0.02, 0, -0.03), hex: C.snow },
    { geo: box(1.6, 0.1, 1.1, 0, y0 + 0.66, -1.4, 0.07, 0, 0.03), hex: C.snow },
    { geo: box(1.6, 0.09, 0.75, 0, y0 + 0.645, 1.64, -0.05), hex: C.snow },
    { geo: box(1.8, 0.06, 0.14, 0, y0 + 0.26, -2.12), hex: C.snow },
    { geo: box(1.8, 0.06, 0.14, 0, y0 + 0.26, 2.12), hex: C.snow },
  ];
  const icicles = [[0.8, -0.55, 0.2], [0.8, 0.35, 0.16], [-0.8, -0.2, 0.22], [-0.8, 0.7, 0.14], [0.3, 1.04, 0.18]];   // shape: x, z, length
  for (let i = 0; i < icicles.length; i++) {
    const [x, z, len] = icicles[i];
    const g = new CylinderGeometry(0.035, 0.004, len, 4, 1, true);
    g.translate(x, y0 + 1.0 - len / 2, z);
    entries.push({ geo: g, hex: C.ice });
  }
  for (let sx = -1; sx <= 1; sx += 2) {
    for (let sz = -1; sz <= 1; sz += 2) {
      entries.push({ geo: cyl(wr, wr, 0.24, 10, sx * 0.84, wr, sz * 1.36, 0, 0, Math.PI / 2), hex: P.tyre });
      entries.push({ geo: cyl(wr * 0.5, wr * 0.5, 0.25, 8, sx * 0.85, wr, sz * 1.36, 0, 0, Math.PI / 2), hex: P.barricade, k: 0.6 });
    }
  }
  return mergeKind(entries, 'frozenCar');
}

/** Frozen: snowy pine ≈ 6.5 m: trunk + 4 stacked needle cones (alternating greens), each with a white snow cap. */
function buildPine() {
  const C = DP.pine.colors;
  const entries = [{ geo: cyl(0.12, 0.2, 1.2, 7, 0, 0.6, 0, 0, 0, 0, true), hex: C.trunk }];
  const tiers = 4, h = 1.6;
  for (let i = 0; i < tiers; i++) {
    const r = 1.6 - i * ((1.6 - 0.6) / (tiers - 1));
    const y = 1.0 + i * 1.2;
    entries.push({ geo: cyl(0, r, h, 9, 0, y + h / 2, 0, 0, i * 0.35, 0), hex: C.needles[i % C.needles.length] });
    entries.push({ geo: cyl(0, r * 0.62, h * 0.42, 9, 0, y + h - h * 0.21 + 0.02, 0, 0, i * 0.35 + 0.17, 0, true), hex: C.snow });
  }
  return mergeKind(entries, 'pine');
}

/** Blossom Valley: a cherry tree 5.6 m: a slim forked trunk under five round puffs of blossom, almost white on top, candy pink
 *  underneath and in the folds. A face that lies inside the neighbouring puffs is left out (nobody can see it). */
function buildBlossom() {
  const C = DP.blossom.colors, deep = lin3(C.crown[0], 1.5), pale = lin3(C.crown[1], 1.2);   // over 1: we look at the shaded side
  const puffs = [[0, 4.2, 0, 1.55], [1.2, 3.65, 0.4, 1.1], [-1.2, 3.75, 0.3, 1.1], [0.1, 3.4, 1.1, 1], [0.1, 3.55, -1.15, 1.1]];   // shape: x, y, z, radius
  const entries = [
    { geo: cyl(0.12, 0.2, 1.7, 6, 0, 0.85, 0, 0, 0, 0, true), hex: C.trunk },
    { geo: cyl(0.06, 0.11, 1.6, 4, 0.46, 2.3, 0.08, 0, 0, -0.66, true), hex: C.trunk },
    { geo: cyl(0.06, 0.11, 1.6, 4, -0.44, 2.25, -0.08, 0, 0, 0.66, true), hex: C.trunk },
  ];
  puffs.forEach((q, i) => {
    const dist = (x, y, z) => Math.min(...puffs.map((o) => (o === q ? 9 : Math.hypot(x - o[0], (y - o[1]) / 0.9, z - o[2]) - o[3])));   // to the other puffs (m), < 0 inside
    const ball = new IcosahedronGeometry(q[3], 1);
    ball.attributes.uv.array.fill(0);                       // no texture: equal uvs let the corners merge
    const g = mergeVertices(ball), p = g.attributes.position, f = g.index.array;
    g.rotateY(i * 1.3).rotateX(i * 0.7).scale(1, 0.9, 1).translate(q[0], q[1], q[2]);
    const seen = (k) => dist(p.getX(f[k]), p.getY(f[k]), p.getZ(f[k])) > -0.02;
    g.setIndex(Array.from(f).filter((_, k) => { k -= k % 3; return seen(k) || seen(k + 1) || seen(k + 2); }));
    entries.push({ geo: g, fn: (x, y, z, nx, ny) => mix3(deep, pale, clamp(0.19 * y + 0.28 * ny + 0.5 * Math.min(Math.abs(dist(x, y, z)), 0.6) - 0.7, 0, 1)) });
  });
  return mergeKind(entries, 'blossom');
}

/** Blossom Valley: 3 m of a low field fence along x: two posts, two rails, none of them quite straight. */
function buildFence() {
  const hex = DP.fence.colors.wood;
  return mergeKind([
    { geo: box(0.14, 1.05, 0.14, -0.75, 0.5, 0, 0, 0, 0.04), hex, k: 0.9 },
    { geo: box(0.14, 1, 0.14, 0.75, 0.48, 0, 0, 0, -0.03), hex, k: 0.9 },
    { geo: box(3.02, 0.13, 0.06, 0, 0.45, 0.09, 0, 0, 0.012), hex },
    { geo: box(3.02, 0.13, 0.06, 0, 0.82, 0.09, 0, 0, -0.014), hex, k: 1.08 },
  ], 'fence');
}

/** Blossom Valley: meadow flowers 1.9 m across: three low tufts of leaves and 12 open flowers (five petals, a yellow heart) that lie on them. */
function buildFlowers() {
  const C = DP.flowers.colors, leaf = lin3(C.leaf, 1.3), foot = lin3(C.leaf, 0.7), heart = lin3(C.heart), entries = [];
  for (let i = 0; i < 15; i++) {                            // 0-2: the tufts, then four flowers on each
    const t = i % 3, a = 2.1 * t + 2.8, R = 0.6 - 0.09 * t, h = 0.6 * R, x = 0.35 * Math.cos(a), z = 0.28 * Math.sin(a);
    if (i < 3) entries.push({ geo: sphere(1, 8, 2, 0, 0, 0, Math.PI / 2).scale(R, h, R).translate(x, -0.02, z), fn: (_, y) => mix3(foot, leaf, clamp(y / h, 0, 1)) });
    else {
      const q = 0.06 * i, u = q * Math.cos(0.8 * i), v = q * Math.sin(0.8 * i), hue = lin3(C.flower[i % 5], 0.9);
      const g = cyl(0, 0.165, 0.05, 10, 0, 0.02, 0, 0, i, 0, true), p = g.attributes.position;
      for (let k = 11; k < 22; k += 2) p.setXYZ(k, p.getX(k) * 0.7, 0, p.getZ(k) * 0.7);   // every other corner of the rim in: petals
      let k = 0;                                            // corners 0-10 are the tip of the cone: the heart
      entries.push({ geo: g.rotateX(v * 0.75).rotateZ(-u * 0.75).translate(x + u * R, Math.sqrt(1 - q * q) * h, z + v * R), fn: () => (k++ < 11 ? heart : hue) });
    }
  }
  return mergeKind(entries, 'flowers');
}

/** Low Tide Road: a fishing boat 4.6 m (z, bow at −z), and a second one in other colours upside down under it: the ground
 *  hides the lower one, and the pose "flipped" (roll 180°) shows it. So a white cabin sits on hulls of two colours. */
function buildBoat() {
  const C = DP.boat.colors, entries = [];
  // an oval ring of the hull: pointed bow that rises, flat stern
  const oval = (rt, rb, h, y, open) => {
    const g = cyl(rt, rb, h, 10, 0, y, 0, 0, 0, 0, open), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i) * 2.7;
      p.setZ(i, Math.min(z, 1.9));
      if (z < 0) p.setY(i, p.getY(i) + 0.07 * z * z);
    }
    return g;
  };
  for (let k = 0; k < 2; k++) {
    const parts = [
      { geo: oval(0.9, 0.5, 0.5, 0.25), hex: C.keel },
      { geo: oval(1.05, 0.9, 0.5, 0.75), hex: C.hull[k] },
      { geo: oval(1.1, 1.05, 0.16, 1.08, true), hex: C.trim },
      { geo: oval(1.0, 1.0, 0.04, 1.0), hex: C.deck },
      { geo: box(1.05, 0.9, 1.2, 0, 1.45, 0.75), hex: C.trim },
      { geo: box(1.09, 0.34, 1.24, 0, 1.6, 0.75), hex: C.glass },
      { geo: box(1.35, 0.12, 1.55, 0, 1.96, 0.7), hex: C.hull[1 - k] },
      { geo: cyl(0.04, 0.06, 2.4, 5, 0, 2.2, -0.35), hex: C.trim },
      { geo: box(0.06, 0.06, 1.7, 0, 2.6, -1.05, 0.5), hex: C.trim },
      { geo: box(0.62, 0.34, 0.5, 0.1, 1.2, -1.1, 0, 0.3), hex: C.crate },
    ];
    for (const e of parts) entries.push(k ? { ...e, geo: e.geo.rotateZ(Math.PI) } : e);
  }
  return mergeKind(entries, 'boat');
}

/** Low Tide Road: a red ball buoy with a white belt and a blinking lamp on a short mast, 2.1 m. */
function buildBuoy() {
  const K = DP.buoy, C = K.colors;
  const ball = new SphereGeometry(0.8, 10, 6);
  ball.translate(0, 0.62, 0);
  return mergeKind([
    { geo: ball, hex: C.body },
    { geo: cyl(0.83, 0.83, 0.26, 10, 0, 0.66, 0, 0, Math.PI / 10, 0, true), hex: C.band },   // turned half a step: the corners of the ball stay under it
    { geo: cyl(0.1, 0.2, 0.7, 6, 0, 1.55, 0, 0, 0, 0, true), hex: C.band },
    { geo: sphere(0.2, 6, 4, 0, 1.96, 0), rgb: emis3(C.lamp, K.emissive) },
  ], 'buoy');
}

/** Low Tide Road: a lighthouse 11 m (low enough for the phone's picture) on boulders: five red and white bands, gallery, lamp room, cap. */
function buildLighthouse() {
  const C = DP.lighthouse.colors, rAt = (y) => 1.6 - 0.07 * y, entries = [];
  for (let i = 0; i < 6; i++) {
    const g = new IcosahedronGeometry(1.15 + 0.2 * (i % 2), 0);
    g.scale(1, 0.7 + 0.25 * (i % 3), 1);
    g.rotateY(i * 1.9);
    g.translate(Math.cos(i * 1.05) * 1.55, 0.1, Math.sin(i * 1.05) * 1.55);
    entries.push({ geo: g, hex: C.rock, k: 0.8 + 0.15 * (i % 3) });
  }
  for (let i = 0; i < 5; i++) entries.push({ geo: cyl(rAt(2.6 + i * 1.6), rAt(1 + i * 1.6), 1.6, 10, 0, 1.8 + i * 1.6, 0, 0, 0, 0, true), hex: C.band[i % 2] });
  entries.push({ geo: cyl(1.4, 1.2, 0.3, 10, 0, 9.05, 0), hex: C.cap }, { geo: cyl(0.7, 0.7, 1.0, 8, 0, 9.7, 0), hex: C.glass }, { geo: cyl(0, 1.05, 0.9, 10, 0, 10.6, 0), hex: C.band[0] });
  return mergeKind(entries, 'lighthouse');
}

/** The 23 district kinds of docs/DISTRICTS.md §7 (geo.<kind>). */
function buildDistrictGeometries(geo) {
  geo.barrier = buildBarrier();
  geo.cones = buildCones();
  geo.billboard = buildBillboard();
  geo.truck = buildTruck();
  geo.neon = buildNeon();
  geo.barrel = buildBarrel();
  geo.container = buildContainer();
  geo.smokestack = buildSmokestack();
  geo.pipe = buildPipe();
  geo.puddle = buildPuddle();
  geo.burningWreck = buildBurningWreck();
  geo.dune = buildDune();
  geo.rock = buildRock();
  geo.reef = buildRock('reef');
  geo.snowbank = buildSnowbank();
  geo.frozenCar = buildFrozenCar();
  geo.pine = buildPine();
  geo.lighthouse = buildLighthouse();
  geo.buoy = buildBuoy();
  geo.boat = buildBoat();
  geo.blossom = buildBlossom();
  geo.fence = buildFence();
  geo.flowers = buildFlowers();
}

// ---------------------------------------------------------------------------------------------
// ModelLibrary (ARCH §6.4)
// ---------------------------------------------------------------------------------------------

/** Resolves 'troop.sniper' / 'sniper' → 'sniper'. */
function troopKey(id) {
  if (typeof id !== 'string') return '';
  return id.startsWith('troop.') ? id.slice(6) : id;
}

// Troop body walk settings (per-vertex iAnim on the single troop meshes): the sniper aims from his
// crate (speed 0 = rest pose), the medic and the flamer march with the squad, phase-shifted so they
// never step in lock with the soldiers around them.
const TROOP_GAIT = Object.freeze({ sniper: { speed: 0, phase: 0 }, medic: { speed: 1, phase: 0.37 }, flamer: { speed: 1, phase: 0.71 } });

const _tip = { x: 0, y: 0, z: 0 };   // weaponTip scratch (buildTroopMesh, init-time)

export class ModelLibrary {
  constructor(ctx) {
    this.ctx = ctx;
    /** @type {Record<string, BufferGeometry>} */
    this.geo = {};
    /** Triangle counts per geometry (debug overlay / PR note). */
    this.stats = {};
    this._uTime = null;
    // soldier-class look uniforms shared by every class material (CHR-2 gear glows, CHR-3 rim light)
    this._look = {
      uHitFlashMix: { value: HIT_FLASH_DIFFUSE_MIX },
      uRimColor: { value: new Vector3(RIM_COLOR[0], RIM_COLOR[1], RIM_COLOR[2]) },
      uRimPower: { value: RIM_POWER },
      uTopFill: { value: TOP_FILL },
      uMagnet: { value: 0 },
      uArmor: { value: 0 },
      uMagnetGlow: { value: linearVec(PALETTE.soldier.magnetGlow !== undefined ? PALETTE.soldier.magnetGlow : 0xC77DFF, MAGNET_GLOW) },
      uArmorGlow: { value: linearVec(PALETTE.fx.armor, ARMOR_GLOW) },
    };
    this._uniforms = new Map();          // classId → uniform set shared by the standard + depth materials
    this._materials = new Map();         // classId → MeshStandardMaterial
    this._depthMaterials = new Map();    // classId → MeshDepthMaterial
    this._ownedMaterials = [];           // every material created here (troops, rigs) for dispose()
    this._ownedGeometries = [];          // per-mesh geometries created for troops / rigs
    this._eyeGlow = NaN;                 // setEyeGlow value (NaN = PALETTE.zombie.eyesEmissive)
    this._initialised = false;
  }

  /** Builds every geometry and asserts the vertex-attribute budget (ARCH §6.4). Returns this. */
  init() {
    if (this._initialised) return this;
    const render = this.ctx ? this.ctx.render : null;
    const renderer = render ? render.renderer : null;
    const caps = renderer && renderer.capabilities ? renderer.capabilities : null;
    const maxAttributes = caps && typeof caps.maxAttributes === 'number' ? caps.maxAttributes : GUARANTEED_MAX_ATTRIBUTES;
    if (VERTEX_ATTRIBUTE_BUDGET > maxAttributes) {
      throw new Error('models: this GPU exposes ' + maxAttributes + ' vertex attributes; the character material needs ' + VERTEX_ATTRIBUTE_BUDGET);
    }
    this._uTime = render && render.uniforms && render.uniforms.uTime ? render.uniforms.uTime : { value: 0 };
    const geo = this.geo;
    for (let i = 0; i < CHARACTER_CLASSES.length; i++) {
      const id = CHARACTER_CLASSES[i];
      const g = BODIES[id] ? zombieGeometry(id) : mergeParts(characterParts(id), id);
      this._assertCharacterAttributes(g, id, maxAttributes);
      geo[id] = g;
    }
    buildStaticGeometries(geo);
    buildDistrictGeometries(geo);                                  // round 5: the 16 district prop kinds (docs/DISTRICTS.md §7)
    for (const k in geo) this.stats[k] = geo[k].userData.tris | 0;
    this._initialised = true;
    // docs/DISTRICTS.md §3.6: the environment (built at boot step 5, before this step 6) adopts the district kinds now and
    // parks one hidden warm proxy per (slot, kind), so render.warmup's "draw every renderable once" pass (step 9b) uploads
    // every district geometry and creates its VAOs (main and shadow-depth) with the real instance buffers
    const env = render ? render.env : null;
    if (env && typeof env.warmDistricts === 'function') {
      try { env.warmDistricts(); } catch (err) { warnOnce('models.warmDistricts', 'env.warmDistricts failed: ' + (err && err.message)); }
    }
    return this;
  }

  /** docs/DISTRICTS.md §6.3: the five zombie classes' eye (and spitter acid-sac) emissive, i.e. every 0.5-tagged piece.
   *  Uniform writes only (no recompile); soldier classes are untouched, the bosses have their own glow. */
  setEyeGlow(v) {
    if (!Number.isFinite(v)) return;
    this._eyeGlow = v;
    for (const id in ZOMBIE_CLASSES) {
      const u = this._uniforms.get(id);
      if (u) u.uEyeEmissive.value = v;
    }
  }

  /** Throws unless a character geometry carries exactly the §6.4 attribute set and fits the GPU. */
  _assertCharacterAttributes(g, id, maxAttributes) {
    const names = Object.keys(g.attributes);
    for (let i = 0; i < CHARACTER_ATTRIBUTES.length; i++) {
      if (!g.attributes[CHARACTER_ATTRIBUTES[i]]) throw new Error('models: "' + id + '" lacks attribute ' + CHARACTER_ATTRIBUTES[i]);
    }
    const used = names.length + INSTANCE_MATRIX_SLOTS + INSTANCE_DATA_SLOTS;
    if (names.length !== CHARACTER_ATTRIBUTES.length || used > maxAttributes) {
      throw new Error('models: "' + id + '" uses ' + used + ' vertex attributes (' + names.join(', ') + ' + instanceMatrix + iAnim + iState); budget ' +
        VERTEX_ATTRIBUTE_BUDGET + ', GPU max ' + maxAttributes);
    }
  }

  /** SQUAD.limb for soldier-type classes, ZOMBIES[classId].limb for zombies (no values live here). */
  limbParamsFor(classId) {
    if (SOLDIER_CLASSES[classId]) return SQUAD.limb;
    if (ZOMBIE_CLASSES[classId]) return ZOMBIES[classId].limb;
    if (classId === 'survivor') return ESCORT.look.survivor.limb;   // 1.5.0 (P3)
    throw new Error('models: no limb params for "' + classId + '"');
  }

  /** Contract helper: attributes a part (color/aPart/aPivot, uv deleted). */
  _tagPart(geo, partId, pivot, hex, emissive = false) {
    return tagPart(geo, partId, pivot, hex, emissive);
  }

  /** Shared uniform set per class (standard and depth materials reference the same objects). */
  _uniformsFor(classId) {
    let u = this._uniforms.get(classId);
    if (u) return u;
    const limb = this.limbParamsFor(classId), zombie = !!ZOMBIE_CLASSES[classId], Z = PALETTE.zombie, cloth = { walker: Z.shirts, runner: Z.hoods, crawler: Z.shirts }[classId];
    const g = this.geo[classId];
    if (!g) throw new Error('models: character geometry "' + classId + '" missing (ModelLibrary.init first)');
    u = {
      uTime: this._uTime,
      uFreq: { value: limb.uFreq }, uLegAmp: { value: limb.uLegAmp }, uArmAmp: { value: limb.uArmAmp },
      uArmRest: { value: limb.uArmRest }, uBobAmp: { value: limb.uBobAmp }, uRecoil: { value: limb.uRecoil || 0 },
      uRecoilTime: { value: RECOIL_SECONDS },
      uSinkDepth: { value: g.boundingBox.max.y + SINK_MARGIN },        // a toppled body is never longer than it is tall
      uToppleFrac: { value: SOLDIER_CLASSES[classId] ? SOLDIER_TOPPLE_FRAC : ZOMBIE_TOPPLE_FRAC },
      uHitFlashInv: { value: 1 / ZOMBIES.common.hitFlash },
      uHitFlashEmissive: { value: zombie ? ZOMBIES.common.hitFlashGlow : HIT_FLASH_EMISSIVE },
      uDeathDark: { value: DEATH_DARK }, uDeathDarkMix: { value: DEATH_DARK_MIX },
      uEyeEmissive: { value: (zombie && Number.isFinite(this._eyeGlow)) ? this._eyeGlow : PALETTE.zombie.eyesEmissive },
      uJaw: { value: limb.uJaw || 0 }, uChomp: { value: new Vector4(...ZOMBIES.common.chomp) },
      uViewFill: { value: new Vector2(...(zombie ? ZOMBIES.common.fill : [0, 0])) },
      uDress: { value: new Float32Array(cloth ? cloth.concat(Z.hairs).flatMap((h, i) => linearVec(h, 1).divide(linearVec(i < 4 ? Z[classId].cloth : Z.hair, 1)).toArray()) : Array(24).fill(1)) },   // over the colours in the vertices
    };
    for (const k in this._look) u[k] = this._look[k];
    this._uniforms.set(classId, u);
    return u;
  }

  /**
   * Lit character material: vertexColors, limb-swing vertex chunk, tint/hit-flash/death fragment chunk,
   * shared uTime. Cached per class; customProgramCacheKey 'gr:char' or 'gr:char-recoil' (soldier classes).
   */
  makeCharacterMaterial(classId) {
    let m = this._materials.get(classId);
    if (m) return m;
    const recoil = !!SOLDIER_CLASSES[classId];
    const uniforms = this._uniformsFor(classId);
    const surf = recoil ? PALETTE.material.cloth : PALETTE.material.skin;
    m = new MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: surf.roughness, metalness: surf.metalness });
    m.name = 'char.' + classId;
    m.onBeforeCompile = (shader) => {
      for (const k in uniforms) shader.uniforms[k] = uniforms[k];
      shader.vertexShader = injectVertex(shader.vertexShader, recoil, true);
      shader.fragmentShader = injectFragment(shader.fragmentShader, recoil);
    };
    m.customProgramCacheKey = () => (recoil ? 'gr:char-recoil' : 'gr:char');
    m.userData.uniforms = uniforms;
    m.userData.classId = classId;
    this._materials.set(classId, m);
    return m;
  }

  /** Shadow depth material with the same vertex deformation (RGBADepthPacking); cached per class. */
  makeCharacterDepthMaterial(classId) {
    let m = this._depthMaterials.get(classId);
    if (m) return m;
    const recoil = !!SOLDIER_CLASSES[classId];
    const uniforms = this._uniformsFor(classId);
    m = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
    m.name = 'charDepth.' + classId;
    m.onBeforeCompile = (shader) => {
      for (const k in uniforms) shader.uniforms[k] = uniforms[k];
      shader.vertexShader = injectVertex(shader.vertexShader, recoil, false);
    };
    m.customProgramCacheKey = () => (recoil ? 'gr:chardepth-recoil' : 'gr:chardepth');
    m.userData.uniforms = uniforms;
    this._depthMaterials.set(classId, m);
    return m;
  }

  /**
   * CHR-2 (GDD §8.2): gear feedback on every soldier-class body. magnet01 → helmet rings glow purple
   * (1.5 Hz pulse); armor01 → blue shoulder glint (moving sweep). Uniform writes only (no recompiles),
   * allocation-free; squad.js drives it from gear:start / gear:end / armor:change / level:start.
   */
  setGearGlow(magnet01, armor01) {
    this._look.uMagnet.value = magnet01 > 0 ? (magnet01 < 1 ? magnet01 : 1) : 0;
    this._look.uArmor.value = armor01 > 0 ? (armor01 < 1 ? armor01 : 1) : 0;
  }

  /** MaterialLibrary-backed standard material when render exists (shared cache), else an owned one. */
  _standard(hex, opts) {
    const ml = this.ctx && this.ctx.render ? this.ctx.render.materials : null;
    if (ml && typeof ml.standard === 'function') {
      try { const m = ml.standard(hex, opts); if (m) return m; } catch (_) { /* fall through to a local material */ }
    }
    const m = new MeshStandardMaterial({
      color: hex,
      roughness: opts && opts.roughness !== undefined ? opts.roughness : PALETTE.material.cloth.roughness,
      metalness: opts && opts.metalness !== undefined ? opts.metalness : 0,
      vertexColors: !!(opts && opts.vertexColors),
    });
    this._ownedMaterials.push(m);
    return m;
  }

  /** Owned emissive detail material (LED, lens, cross, headlights): one per call so owners may animate it. */
  _glow(hex, intensity) {
    const m = new MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: intensity > 0 ? intensity : PALETTE.props.windowLitEmissive, roughness: PALETTE.material.glass.roughness, metalness: 0 });
    this._ownedMaterials.push(m);
    return m;
  }

  /**
   * Geometry for a single (non-instanced) character Mesh: shares the class vertex buffers and adds
   * constant per-vertex iAnim/iState so the character shader renders it as one body with the given gait.
   */
  _singleCharacterGeometry(classId, speed, phase) {
    const base = this.geo[classId];
    const g = new BufferGeometry();
    g.setIndex(base.index);
    for (const name in base.attributes) g.setAttribute(name, base.attributes[name]);
    const n = base.attributes.position.count;
    const anim = new Float32Array(n * 4);
    const state = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      anim[i * 4] = phase; anim[i * 4 + 1] = speed; anim[i * 4 + 2] = IANIM_NEVER; anim[i * 4 + 3] = IANIM_NEVER;
      state[i * 4] = 0; state[i * 4 + 1] = 1; state[i * 4 + 2] = 1; state[i * 4 + 3] = 1;
    }
    g.setAttribute('iAnim', new BufferAttribute(anim, 4));
    g.setAttribute('iState', new BufferAttribute(state, 4));
    g.boundingBox = base.boundingBox.clone();
    g.boundingSphere = base.boundingSphere.clone();
    g.name = classId + '.single';
    this._ownedGeometries.push(g);
    return g;
  }

  /** Character body Mesh for a troop variant (character material + matching depth material). */
  _troopBody(classId) {
    const gait = TROOP_GAIT[classId];
    const body = new Mesh(this._singleCharacterGeometry(classId, gait.speed, gait.phase), this.makeCharacterMaterial(classId));
    body.name = 'body';
    body.customDepthMaterial = this.makeCharacterDepthMaterial(classId);
    return body;
  }

  /**
   * CHR-6: flat additive ground ring under a troop (troop colour identity inside the blob); 'ring' child,
   * no shadow, no depth write. One owned material per troop (troops.js may fade it).
   */
  _ring(hex, scale) {
    const x = DIMS.troopExtras;
    const m = new MeshBasicMaterial({ color: hex, transparent: true, opacity: x.ringOpacity, blending: AdditiveBlending, depthWrite: false, toneMapped: false });
    m.name = 'troop.ring';
    this._ownedMaterials.push(m);
    const ring = new Mesh(this.geo.troopRing, m);
    ring.name = 'ring';
    ring.position.y = x.ringY;
    if (scale !== 1) ring.scale.set(scale, 1, scale);
    ring.renderOrder = 1;
    return ring;
  }

  /** Invisible named marker Mesh (muzzle / nozzle / barrel tips that troops.js reads with getWorldPosition). */
  _marker(name, x, y, z) {
    const m = new Mesh(this.geo.marker, this._standard(PALETTE.soldier.rifle, PALETTE.material.metal));
    m.name = name;
    m.position.set(x, y, z);
    m.visible = false;
    return m;
  }

  /**
   * Troop meshes (ARCH §6.4 / §6.6; CHR-6 readability). Accepts 'sniper' | 'troop.sniper' etc. Returns a
   * Group facing −Z at yaw 0, feet at y = 0 (built at scale 1; troops.js applies TROOPS[k].scale), with the
   * named children troops.js animates: 'discs' (drone rotor blur), 'wheels' (APC running gear, merged),
   * 'cross' (medic), 'ring' (additive ground ring: sniper / medic / flamer), 'barrel'/'nozzle' muzzle
   * markers and the emissive 'led' / 'lens' / 'headlights' parts (each with its own material). The
   * flamer's tanks are merged into its body. Draw calls: sniper 4, medic 3, flamer 2, drone 3, APC 3.
   */
  buildTroopMesh(id) {
    const key = troopKey(id);
    const g = new Group();
    g.name = 'troop.' + key;
    switch (key) {
      case 'sniper': {
        const lift = TROOPS.sniper.crateH + DIMS.troopExtras.palletH;     // pallet + crate perch
        const body = this._troopBody('sniper');
        body.position.y = lift;
        const crate = new Mesh(this.geo.sniperCrate, this._standard(0xffffff, { vertexColors: true, roughness: PALETTE.material.cloth.roughness, metalness: 0 }));
        crate.name = 'crate';
        const lens = new Mesh(this.geo.sniperLens, this._glow(PALETTE.troop.sniperLens, DIMS.troopExtras.ledEmissive));
        lens.name = 'lens';
        lens.position.y = lift;
        weaponTip('sniper', _tip);
        g.add(body, crate, lens, this._ring(PALETTE.troop.sniperLens, DIMS.troopExtras.sniperRing), this._marker('barrel', _tip.x, _tip.y + lift, _tip.z));
        break;
      }
      case 'medic': {
        const body = this._troopBody('medic');
        const cross = new Mesh(this.geo.medicCross, this._glow(PALETTE.troop.medicCross));
        cross.name = 'cross';                                              // helmet top + pack top + pack back
        g.add(body, cross, this._ring(PALETTE.ui.success, 1));
        break;
      }
      case 'flamer': {
        const body = this._troopBody('flamer');                            // fuel tanks are part of the body
        weaponTip('flamer', _tip);
        g.add(body, this._ring(PALETTE.troop.flame, 1), this._marker('nozzle', _tip.x, _tip.y, _tip.z));
        break;
      }
      case 'drone': {
        const dd = DIMS.drone;
        const x = DIMS.troopExtras;
        const metal = { vertexColors: true, roughness: PALETTE.material.metal.roughness, metalness: PALETTE.material.metal.metalness };
        const body = new Mesh(this.geo.drone, this._standard(0xffffff, metal));
        body.name = 'body';
        const discMat = new MeshBasicMaterial({ color: PALETTE.fx.white, transparent: true, opacity: x.discOpacity, depthWrite: false });
        discMat.name = 'troop.droneDiscs';
        this._ownedMaterials.push(discMat);
        const discs = new Mesh(this.geo.droneDiscs, discMat);
        discs.name = 'discs';
        discs.position.y = 0.11;
        discs.renderOrder = 1;
        const led = new Mesh(this.geo.droneLed, this._glow(PALETTE.troop.droneLed, x.ledEmissive));
        led.name = 'led';
        led.position.set(0, dd.bodyH * 0.62 + dd.bodyH * 0.35 + 0.025, 0.04);   // on the canopy top (seen from the chase camera)
        g.add(body, discs, led, this._marker('barrel', 0, -dd.bodyH / 2 - 0.04, -dd.bodyD / 2 - dd.gunL + 0.08));
        break;
      }
      case 'apc': {
        const a = DIMS.apc;
        const hull = new Mesh(this.geo.apc, this._standard(0xffffff, { vertexColors: true, roughness: PALETTE.material.car.roughness, metalness: PALETTE.material.car.metalness }));
        hull.name = 'hull';
        const wheels = new Mesh(this.geo.apcWheels, this._standard(0xffffff, { vertexColors: true, roughness: PALETTE.material.rubber.roughness, metalness: PALETTE.material.rubber.metalness }));
        wheels.name = 'wheels';
        wheels.userData.merged = true;                                     // six wheels in one mesh: troops.js does not spin it
        const lights = new Mesh(this.geo.apcLight, this._glow(PALETTE.troop.apcLight, 1.5));
        lights.name = 'headlights';
        const y0 = a.wheelR - 0.1;
        lights.position.set(0, y0 + a.h * 0.55, -a.l * 0.5 - 0.02);
        g.add(hull, wheels, lights, this._marker('barrel', 0, y0 + a.h + a.turretH * 0.6, 0.2 - a.turretW * 0.45 - a.gunL));
        break;
      }
      default:
        throw new Error('models: unknown troop id "' + id + '"');
    }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = o.visible && !(o.material && o.material.transparent); o.receiveShadow = false; } });
    return g;
  }

  /**
   * 1.5.0 (P3): the escort's rescue truck — a Group (origin at the truck centre on the ground, nose at −Z) with children 'body',
   * 'wheels', 'lights' (head lights) and 'blinkL' / 'blinkR' (amber, the owner toggles them): 5 draws. Every call builds a new one.
   */
  buildRescueTruck() {
    const T = ESCORT.truck, k = ESCORT.look.truck, g = new Group();
    g.name = 'escort.truck';
    const body = new Mesh(this.geo.escortTruck, this._standard(0xffffff, { vertexColors: true, roughness: PALETTE.material.car.roughness, metalness: PALETTE.material.car.metalness * 0.5 }));
    body.name = 'body';
    const wheels = new Mesh(this.geo.escortWheels, this._standard(0xffffff, { vertexColors: true, roughness: PALETTE.material.rubber.roughness, metalness: PALETTE.material.rubber.metalness }));
    wheels.name = 'wheels';
    const lights = new Mesh(mergeAll([box(0.32, 0.16, 0.06, -T.halfW * 0.65, 0.88, 0), box(0.32, 0.16, 0.06, T.halfW * 0.65, 0.88, 0),
      box(1.1, 0.1, 0.16, 0, 2.08, T.cabL * 0.35)], 'escortLights'), this._glow(k.light, 1.6));
    lights.name = 'lights';
    lights.position.z = -T.length / 2 - 0.03;
    this._ownedGeometries.push(lights.geometry);
    g.add(body, wheels, lights);
    for (let s = -1; s <= 1; s += 2) {
      const geo = mergeAll([box(0.12, 0.1, 0.1, s * (T.halfW - 0.04), 0.88, -T.length / 2 - 0.02), box(0.12, 0.1, 0.1, s * (T.halfW - 0.04), T.bedY + 0.1, T.length / 2 + 0.03)], 'escortBlink');
      this._ownedGeometries.push(geo);
      const m = new Mesh(geo, this._glow(k.blink, 2.2));
      m.name = s < 0 ? 'blinkL' : 'blinkR';
      m.visible = false;
      g.add(m);
    }
    return g;
  }

  /**
   * The glow of a boss (bossrig.js BossSkin; the caller owns it): unlit HDR basic on a skinned mesh, each vertex times uGlowCol[aGlow] — 0 eyes, 1 sacs, 2 core;
   * userData.glowCols, written per frame (SculptRig.mood). Brighter where it faces us, darker and more saturated toward its edge: a ball of light, not a disc.
   */
  bossGlowMaterial() {
    const m = new MeshBasicMaterial({ color: 0xffffff, vertexColors: true, toneMapped: false }), cols = [new Vector3(1, 1, 1), new Vector3(1, 1, 1), new Vector3(1, 1, 1)];
    m.name = 'boss.glow';
    m.userData.glowCols = cols;
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uGlowCol = { value: cols };
      shader.vertexShader = replaceChunk(shader.vertexShader, 'common', '#include <common>\nattribute float aGlow;\nvarying float vGlow;\nvarying vec3 vFace;');
      shader.vertexShader = replaceChunk(shader.vertexShader, 'begin_vertex', '#include <begin_vertex>\n\tvGlow = aGlow;\n\tvFace = transformedNormal;');
      shader.fragmentShader = replaceChunk(shader.fragmentShader, 'common', '#include <common>\nuniform vec3 uGlowCol[ 3 ];\nvarying float vGlow;\nvarying vec3 vFace;');
      shader.fragmentShader = replaceChunk(shader.fragmentShader, 'color_fragment',
        /* glsl */`#include <color_fragment>
	diffuseColor.rgb *= vGlow < 0.5 ? uGlowCol[ 0 ] : ( vGlow < 1.5 ? uGlowCol[ 1 ] : uGlowCol[ 2 ] );
	vec3 c = diffuseColor.rgb; float f = abs( normalize( vFace ).z );
	diffuseColor.rgb *= ( 0.4 + 0.8 * f ) * mix( c / max( max( c.r, c.g ), max( c.b, 0.001 ) ), vec3( 1.0 ), smoothstep( 0.1, 0.85, f ) );`);
    };
    m.customProgramCacheKey = () => 'gr:bossglow';
    return m;
  }

  /** Disposes every geometry and every material this library created (MaterialLibrary caches are render's). */
  dispose() {
    for (const k in this.geo) { if (this.geo[k] && this.geo[k].dispose) this.geo[k].dispose(); }
    this.geo = {};
    this.stats = {};
    for (const m of this._materials.values()) m.dispose();
    for (const m of this._depthMaterials.values()) m.dispose();
    this._materials.clear();
    this._depthMaterials.clear();
    this._uniforms.clear();
    for (let i = 0; i < this._ownedMaterials.length; i++) this._ownedMaterials[i].dispose();
    this._ownedMaterials.length = 0;
    for (let i = 0; i < this._ownedGeometries.length; i++) this._ownedGeometries[i].dispose();
    this._ownedGeometries.length = 0;
    this._initialised = false;
  }
}

// ---------------------------------------------------------------------------------------------
// CharacterInstances (ARCH §6.4): one InstancedMesh per character pool with iAnim / iState
// ---------------------------------------------------------------------------------------------

/**
 * Kept as the attribute's clearUpdateRanges(): WebGLAttributes calls it after every upload, and
 * emptying the array would make the next frame re-push (and V8 may re-allocate the backing store).
 * With a single persistent range record per attribute the array never changes after the first commit.
 */
function keepUpdateRanges() {}

/** Points `attr` at one persistent [0, count) update range (three's addUpdateRange allocates per call). */
function commitRange(attr, range, count) {
  const ranges = attr.updateRanges;
  if (ranges.length !== 1 || ranges[0] !== range) { ranges.length = 0; ranges.push(range); }
  range.start = 0;
  range.count = count;
  attr.needsUpdate = true;
}

export class CharacterInstances {
  /**
   * @param {object} ctx
   * @param {string} classId 'soldier' | 'walker' | 'runner' | 'crawler' | 'brute' | 'spitter' (troop classes allowed)
   * @param {number} capacity High-tier capacity (never grows)
   * @param {{castShadow?:boolean, receiveShadow?:boolean, geo?:string}} [opts] geo (1.7.2): another ModelLibrary geometry for the class
   *   material ('soldierLight')
   * The mesh is NOT added to the scene (owners add it); it ships with the class material and the
   * matching customDepthMaterial, count = 0, frustumCulled = false, DynamicDrawUsage everywhere.
   */
  constructor(ctx, classId, capacity, opts) {
    this.ctx = ctx;
    this.classId = classId;
    this.capacity = capacity | 0;
    this.count = 0;
    /** Swap-remove notification: onMove(from, to) — the instance that lived at `from` now lives at `to`. */
    this.onMove = null;
    const models = ctx ? ctx.models : null;
    const key = (opts && opts.geo) || classId;
    if (!models || !models.geo || !models.geo[key]) {
      throw new Error('models: CharacterInstances needs ctx.models.geo.' + key + ' (ModelLibrary.init first)');
    }
    const base = models.geo[key];
    // Per-pool geometry: shares the class vertex buffers, owns its instanced attributes.
    const g = new BufferGeometry();
    g.setIndex(base.index);
    for (const name in base.attributes) g.setAttribute(name, base.attributes[name]);
    g.boundingBox = base.boundingBox.clone();
    g.boundingSphere = base.boundingSphere.clone();
    g.name = key + '.instances';
    const anim = new InstancedBufferAttribute(new Float32Array(this.capacity * 4), 4);
    const state = new InstancedBufferAttribute(new Float32Array(this.capacity * 4), 4);
    anim.setUsage(DynamicDrawUsage);
    state.setUsage(DynamicDrawUsage);
    const aa = anim.array, sa = state.array;
    for (let i = 0; i < this.capacity; i++) {
      aa[i * 4] = 0; aa[i * 4 + 1] = 1; aa[i * 4 + 2] = IANIM_NEVER; aa[i * 4 + 3] = IANIM_NEVER;
      sa[i * 4] = 0; sa[i * 4 + 1] = 1; sa[i * 4 + 2] = 1; sa[i * 4 + 3] = 1;
    }
    g.setAttribute('iAnim', anim);
    g.setAttribute('iState', state);
    this.geometry = g;
    this.attrs = { iAnim: anim, iState: state };
    this._anim = aa;
    this._state = sa;
    const mesh = new InstancedMesh(g, models.makeCharacterMaterial(classId), this.capacity);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.customDepthMaterial = models.makeCharacterDepthMaterial(classId);
    mesh.castShadow = !!(opts && opts.castShadow);
    mesh.receiveShadow = !!(opts && opts.receiveShadow);
    mesh.name = 'characters.' + key;
    this.mesh = mesh;
    this._matrix = mesh.instanceMatrix.array;
    // persistent update-range records (one per uploaded attribute) that three never clears (see keepUpdateRanges)
    this._rangeMatrix = { start: 0, count: 0 };
    this._rangeAnim = { start: 0, count: 0 };
    this._rangeState = { start: 0, count: 0 };
    mesh.instanceMatrix.clearUpdateRanges = keepUpdateRanges;
    anim.clearUpdateRanges = keepUpdateRanges;
    state.clearUpdateRanges = keepUpdateRanges;
  }

  /** Allocates the next dense index with default anim/state and a zero-scale matrix, or −1 when full. */
  alloc() {
    if (this.count >= this.capacity) return -1;
    const i = this.count++;
    const a = this._anim, s = this._state, o = i * 4;
    a[o] = 0; a[o + 1] = 1; a[o + 2] = IANIM_NEVER; a[o + 3] = IANIM_NEVER;
    s[o] = 0; s[o + 1] = 1; s[o + 2] = 1; s[o + 3] = 1;
    // zero-scale matrix until the owner writes one (never flashes an identity body at the origin)
    const m = this._matrix, mo = i * 16;
    for (let k = 0; k < 15; k++) m[mo + k] = 0;
    m[mo + 15] = 1;
    this.mesh.count = this.count;
    return i;
  }

  /**
   * Frees index i by swap-remove (matrix + both attributes of the last instance move into i); calls
   * onMove(last, i) synchronously when another instance moved. Out-of-range indices are ignored.
   */
  free(i) {
    if (i < 0 || i >= this.count) return;
    const last = this.count - 1;
    if (i !== last) {
      const m = this._matrix, a = this._anim, s = this._state;
      const mo = i * 16, ml = last * 16, o = i * 4, ol = last * 4;
      for (let k = 0; k < 16; k++) m[mo + k] = m[ml + k];
      for (let k = 0; k < 4; k++) { a[o + k] = a[ol + k]; s[o + k] = s[ol + k]; }
    }
    this.count = last;
    this.mesh.count = last;
    if (i !== last && this.onMove) this.onMove(last, i);
  }

  /** 1.7.2: moves instance i to the pool `to` (matrix, anim and state as they are) and frees it here (onMove as in free); its index there, −1 = full. */
  moveTo(i, to) {
    const j = to.alloc();
    if (j < 0) return -1;
    const m = this._matrix, a = this._anim, s = this._state, tm = to._matrix, ta = to._anim, ts = to._state;
    for (let k = 0; k < 16; k++) tm[j * 16 + k] = m[i * 16 + k];
    for (let k = 0; k < 4; k++) { ta[j * 4 + k] = a[i * 4 + k]; ts[j * 4 + k] = s[i * 4 + k]; }
    this.free(i);
    return j;
  }

  /** Frees everything at once (no onMove calls); allocation-free. */
  clear() {
    this.count = 0;
    this.mesh.count = 0;
  }

  /**
   * Composes T(x,y,z) · Ry(yaw) · Rz(roll) · Rx(pitchTopple) · S(scale) straight into instanceMatrix.
   * Positive pitch tips the body toward its own +Z (backward for a −Z-facing character); `roll` is the
   * optional GDD §3.1 lean (6° into lateral movement). No allocation.
   */
  writeMatrix(i, x, y, z, yaw, pitchTopple, scale, roll = 0) {
    const m = this._matrix, o = i * 16;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitchTopple), sp = Math.sin(pitchTopple);
    const cr = Math.cos(roll), sr = Math.sin(roll);
    // R = Ry · Rz · Rx (column-major)
    m[o] = cy * cr * scale;
    m[o + 1] = sr * scale;
    m[o + 2] = -sy * cr * scale;
    m[o + 3] = 0;
    m[o + 4] = (-cy * sr * cp + sy * sp) * scale;
    m[o + 5] = cr * cp * scale;
    m[o + 6] = (sy * sr * cp + cy * sp) * scale;
    m[o + 7] = 0;
    m[o + 8] = (cy * sr * sp + sy * cp) * scale;
    m[o + 9] = -cr * sp * scale;
    m[o + 10] = (-sy * sr * sp + cy * cp) * scale;
    m[o + 11] = 0;
    m[o + 12] = x;
    m[o + 13] = y;
    m[o + 14] = z;
    m[o + 15] = 1;
  }

  /** iAnim.z = hit time (seconds, same clock as render.uniforms.uTime). */
  setHit(i, nowSec) { this._anim[i * 4 + 2] = nowSec; }
  /** iAnim.w = fire time (recoil, soldier classes). */
  setFire(i, nowSec) { this._anim[i * 4 + 3] = nowSec; }
  /** iState.x = death progress 0..1 (see the header for the per-class convention). */
  setDeath(i, t01) { this._state[i * 4] = t01; }
  /** iAnim.y = walk speed factor (1 class gait; 0 freezes the limbs in the rest pose). */
  setSpeed(i, v) { this._anim[i * 4 + 1] = v; }
  /** iState.yzw = diffuse tint multiplier (1,1,1 neutral; > 1 brightens, e.g. burning orange). */
  setTint(i, r, g, b) { const o = i * 4; this._state[o + 1] = r; this._state[o + 2] = g; this._state[o + 3] = b; }
  /** iAnim.x = walk clock offset in seconds (per-instance variety). */
  setPhase(i, p) { this._anim[i * 4] = p; }

  /**
   * Once per frame: uploads [0, count) of the matrix and both attributes. Always uploads (owners may
   * write instanceMatrix.array directly, e.g. squad's roll-aware TRS); allocation-free (persistent
   * update ranges instead of addUpdateRange).
   */
  commit() {
    const n = this.count;
    if (n === 0) return;
    commitRange(this.mesh.instanceMatrix, this._rangeMatrix, n * 16);
    commitRange(this.attrs.iAnim, this._rangeAnim, n * 4);
    commitRange(this.attrs.iState, this._rangeState, n * 4);
  }

  /** Removes the mesh from its parent and disposes the per-pool geometry (class buffers belong to ModelLibrary). */
  dispose() {
    if (this.mesh.parent) this.mesh.parent.remove(this.mesh);
    this.geometry.dispose();
    this.mesh.dispose();
    this.onMove = null;
  }
}
