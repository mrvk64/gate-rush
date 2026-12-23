/* Gate Rush 1.7.2 (c) 2026 mrvk64. All rights reserved. */




































import {
BufferGeometry, BufferAttribute, InstancedBufferAttribute, Float32BufferAttribute,
BoxGeometry, SphereGeometry, CylinderGeometry, PlaneGeometry, CircleGeometry, IcosahedronGeometry, TorusGeometry, RingGeometry,
MeshStandardMaterial, MeshDepthMaterial, MeshBasicMaterial, RGBADepthPacking,
InstancedMesh, Mesh, Group, Color, Vector3, Quaternion, Matrix4, DynamicDrawUsage, AdditiveBlending,
SkinnedMesh, Skeleton, Bone, Uint16BufferAttribute,
LinearSRGBColorSpace, Shape, ExtrudeGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Rng, hashString, clamp, lerp, warnOnce } from './util.js';
import {
SQUAD, FIRE, GATE_RULES, ZOMBIES, BOSSES, TROOPS, PICKUPS, RENDER, PALETTE, DISTRICT_PROPS,
ESCORT,
} from './data.js';






export const PART = Object.freeze({
TORSO: 0, LEG_L: 1, LEG_R: 2, ARM_L: 3, ARM_R: 4, HEAD: 5, RIFLE: 6, JAW: 7,
});


const CHARACTER_ATTRIBUTES = ['position', 'normal', 'color', 'aPart', 'aPivot'];
const INSTANCE_MATRIX_SLOTS = 4;
const INSTANCE_DATA_SLOTS = 2;
const VERTEX_ATTRIBUTE_BUDGET = CHARACTER_ATTRIBUTES.length + INSTANCE_MATRIX_SLOTS + INSTANCE_DATA_SLOTS;
const GUARANTEED_MAX_ATTRIBUTES = 16;


const SOLDIER_CLASSES = Object.freeze({ soldier: true, sniper: true, flamer: true, medic: true });
const ZOMBIE_CLASSES = Object.freeze({ walker: true, runner: true, crawler: true, brute: true, spitter: true });
const CHARACTER_CLASSES = ['soldier', 'sniper', 'flamer', 'medic', 'walker', 'runner', 'crawler', 'brute', 'spitter', 'survivor',
'soldierLight'];




const SOLDIER_TOPPLE_FRAC = SQUAD.death.topple / (SQUAD.death.topple + SQUAD.death.sink);
const ZOMBIE_TOPPLE_FRAC = 0;

const RECOIL_SECONDS = FIRE.muzzleFlash.ms / 1000;

const DEATH_DARK = 0.12;
const DEATH_DARK_MIX = 0.6;

const SINK_MARGIN = 0.15;


const HIT_FLASH_DIFFUSE_MIX = 0.5;
const HIT_FLASH_EMISSIVE = 0.35;

const TAG = Object.freeze({ NONE: 0, HELM_DOME: 0.125, HELM_BRIM: 0.25, EMISSIVE: 0.5, SHOULDER: 0.75 });


const RIM_COLOR = [1.0 * 0.3, 0.82 * 0.3, 0.6 * 0.3];
const RIM_POWER = 2.5;
const TOP_FILL = 0.1;


const MAGNET_GLOW = 0.8;
const ARMOR_GLOW = 0.6;

const IANIM_NEVER = -1e3;









const GLSL_VERT_PROLOGUE = `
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
const float GR_TAU = 6.28318530718;
float grWalkT() { return ( uTime * iAnim.y + iAnim.x ) * uFreq * GR_TAU; }
float grAmpK() { return clamp( iAnim.y, 0.0, 1.5 ); }
vec3 grRotX( vec3 v, float c, float s ) { return vec3( v.x, c * v.y - s * v.z, s * v.y + c * v.z ); }
// Rotation (rad) about +X at aPivot for part p given the walk phase sine sw. Positive = toward −Z,
// so a hanging limb (−Y) swings forward for a positive angle.
float grAngle( float p, float sw ) {
	float k = grAmpK();
	if ( p < 0.5 ) return 0.0;
	if ( p < 1.5 ) return uLegAmp * sw * k;
	if ( p < 2.5 ) return - uLegAmp * sw * k;
#ifdef GR_RECOIL
	// soldiers: both arms and the rifle sway together (they hold one weapon; the arms are baked in the
	// aiming pose pre-rotated by −uArmRest, so uArmRest brings them back onto the rifle)
	if ( p < 4.5 ) return uArmRest + uArmAmp * 0.5 * sw * k;
	if ( p < 5.5 ) return uLegAmp * 0.12 * sin( 2.0 * grWalkT() ) * k;
	if ( p < 6.5 ) return uArmAmp * 0.5 * sw * k;
#else
	// zombies: each arm swings opposite its own leg around the class "zombie reach" rest angle
	if ( p < 3.5 ) return uArmRest - uArmAmp * sw * k;
	if ( p < 4.5 ) return uArmRest + uArmAmp * sw * k;
	if ( p < 5.5 ) return uLegAmp * 0.12 * sin( 2.0 * grWalkT() ) * k;
#endif
	return 0.0;
}
float grSink() { return uSinkDepth * smoothstep( uToppleFrac, 1.0, iState.x ); }
`;

const GLSL_VERT_VARYINGS = `
varying vec4 vGrAnim;
varying vec4 vGrState;
varying float vGrEmis;
varying float vGrPart;
`;


const GLSL_BEGINNORMAL = `
vec3 objectNormal = vec3( normal );
{
	float grP = floor( aPart + 0.01 );
	float grA = grAngle( grP, sin( grWalkT() ) );
	if ( grA != 0.0 ) { float c = cos( grA ); float s = sin( grA ); objectNormal = grRotX( objectNormal, c, s ); }
}
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif
`;


const GLSL_BEGIN = `
vec3 transformed = vec3( position );
{
	float grP = floor( aPart + 0.01 );
	float grT = grWalkT();
	float grA = grAngle( grP, sin( grT ) );
	if ( grA != 0.0 ) { float c = cos( grA ); float s = sin( grA ); transformed = aPivot + grRotX( transformed - aPivot, c, s ); }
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
	vGrEmis = fract( aPart );          // piece tag (TAG), decoded in the fragment chunk
	vGrPart = grP;
#endif
}
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif
`;



const GLSL_PROJECT = `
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


const GLSL_WORLDPOS = `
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

const GLSL_FRAG_PROLOGUE = `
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
uniform vec3 uRifleGlow;
uniform vec3 uRimColor;
uniform float uRimPower;
uniform float uTopFill;
uniform float uMagnet;
uniform float uArmor;
uniform vec3 uMagnetGlow;
uniform vec3 uArmorGlow;
`;


const GLSL_COLOR_FRAG = `
#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif
float grFlash = max( 0.0, 1.0 - ( uTime - vGrAnim.z ) * uHitFlashInv );
diffuseColor.rgb *= vGrState.yzw;
diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.0 ), uHitFlashMix * grFlash );
diffuseColor.rgb = mix( diffuseColor.rgb, vec3( uDeathDark ), vGrState.x * uDeathDarkMix );
`;





const GLSL_EMISSIVE_FRAG = `
#include <emissivemap_fragment>
float grTag = vGrEmis;
float grAlive = 1.0 - vGrState.x;
totalEmissiveRadiance += diffuseColor.rgb * ( step( 0.4, grTag ) * step( grTag, 0.6 ) ) * uEyeEmissive * grAlive;
totalEmissiveRadiance += vec3( grFlash * uHitFlashEmissive );
#ifdef GR_RECOIL
	totalEmissiveRadiance += uRifleGlow * step( 5.5, vGrPart ) * ( 1.0 - step( 6.5, vGrPart ) );
	{
		vec3 grV = isOrthographic ? vec3( 0.0, 0.0, 1.0 ) : normalize( vViewPosition );
		float grRim = pow( 1.0 - saturate( dot( normal, grV ) ), uRimPower );
		float grTop = saturate( dot( normal, normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) ) );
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





function replaceChunk(src, name, body, optional) {
const tag = '#include <' + name + '>';
if (src.indexOf(tag) < 0) {
if (optional) return src;
throw new Error('models: shader chunk <' + name + '> not found (three.js version mismatch?)');
}
return src.replace(tag, body);
}


function injectVertex(src, recoil, withVaryings) {
let head = '';
if (recoil) head += '#define GR_RECOIL\n';
if (withVaryings) head += '#define GR_VARYINGS\n' + GLSL_VERT_VARYINGS;
let s = head + GLSL_VERT_PROLOGUE + src;

s = replaceChunk(s, 'beginnormal_vertex', GLSL_BEGINNORMAL, !withVaryings);
s = replaceChunk(s, 'begin_vertex', GLSL_BEGIN, false);
s = replaceChunk(s, 'project_vertex', GLSL_PROJECT, false);
s = replaceChunk(s, 'worldpos_vertex', GLSL_WORLDPOS, !withVaryings);
return s;
}


function injectFragment(src, recoil) {
let s = (recoil ? '#define GR_RECOIL\n' : '') + GLSL_FRAG_PROLOGUE + src;
s = replaceChunk(s, 'color_fragment', GLSL_COLOR_FRAG, false);
s = replaceChunk(s, 'emissivemap_fragment', GLSL_EMISSIVE_FRAG, false);
return s;
}







const DIMS = Object.freeze({


soldier: {
hipY: 0.64, hipHalf: 0.068, legW: 0.11, legD: 0.13, bootH: 0.085, bootW: 0.125, bootD: 0.2,
torsoW: 0.28, torsoH: 0.4, torsoD: 0.18, beltH: 0.05, rigH: 0.15,
shoulderY: 1.0, shoulderHalf: 0.165, padW: 0.095, padH: 0.07, padD: 0.15,
armW: 0.075, armD: 0.085, handS: 0.065,
headS: 0.19, neckGap: 0.04, helmetR: 0.128, brimR: 0.142, brimH: 0.025,
pack: { w: 0.22, h: 0.27, d: 0.11 },

elbowR: [0.185, 0.82, 0.04], handR: [0.08, 0.895, -0.04],
elbowL: [-0.1, 0.84, -0.14], handL: [0.07, 0.92, -0.26],
},
rifle: {
x: 0.08, y: 0.955, recvL: 0.2, recvZ: -0.1, recvH: 0.075, recvW: 0.05,
stockL: 0.1, stockH: 0.085, guardL: 0.11, guardH: 0.06, barrelL: 0.07, barrelS: 0.026, magH: 0.11,
sniperExtra: 0.26, scopeL: 0.16, scopeS: 0.045,
flamerR: 0.05, flamerL: 0.26, kit: { w: 0.2, h: 0.15, d: 0.1 },
},
walker: { legLen: 0.72, legW: 0.15, legD: 0.17, hipHalf: 0.11, torsoW: 0.36, torsoH: 0.5, torsoD: 0.24, hunch: -0.32,
shoulderHalf: 0.23, armLen: 0.58, armW: 0.11, armD: 0.12, headW: 0.22, headH: 0.24, headD: 0.24 },
runner: { legLen: 0.74, legW: 0.12, legD: 0.14, hipHalf: 0.1, torsoW: 0.3, torsoH: 0.44, torsoD: 0.2, hunch: -0.5,
shoulderHalf: 0.19, armLen: 0.5, armW: 0.09, armD: 0.1, headW: 0.2, headH: 0.22, headD: 0.22 },
crawler: { bodyW: 0.34, bodyH: 0.22, bodyD: 0.6, bodyY: 0.42, legLen: 0.42, legW: 0.12, hipHalf: 0.14, hipZ: 0.24,
armLen: 0.42, armW: 0.1, shoulderHalf: 0.17, shoulderZ: -0.2, headW: 0.24, headH: 0.2, headD: 0.26 },
brute: { legLen: 1.1, legW: 0.34, legD: 0.36, hipHalf: 0.3, footH: 0.14, torsoW: 1.1, torsoH: 1.0, torsoD: 0.62,
shoulderHalf: 0.7, armLen: 1.15, armW: 0.3, armD: 0.3, fist: 0.34, headW: 0.36, headH: 0.34, headD: 0.36 },
spitter: { legLen: 0.7, legW: 0.13, legD: 0.14, hipHalf: 0.12, bellyR: 0.36, chestW: 0.4, chestH: 0.3, chestD: 0.3,
shoulderHalf: 0.24, armLen: 0.5, armW: 0.09, armD: 0.1, headW: 0.22, headH: 0.22, headD: 0.24, sacR: 0.12 },
colossus:{ legLen: 2.6, legW: 0.9, hipHalf: 0.8, torsoW: 3.2, torsoH: 2.6, torsoD: 1.8,
shoulderHalf: 2.0, armLen: 3.0, armW: 0.8, headW: 0.9, headH: 0.8, cavityW: 1.4, cavityH: 1.3, coreR: 0.55 },
rig: { coreR: 0.07, plateW: 0.15, plateH: 0.12, plateD: 0.025, chainLinks: 6, linkR: 0.04, linkTube: 0.012, shieldR: 0.3 },
props: {
barricade: { w: 1.6, baseH: 0.3, baseD: 0.5, topH: 0.5, topD: 0.3 },
sandbag: { w: 0.6, h: 0.22, d: 0.4 },
car: { w: 1.8, h: 0.6, l: 4.2, cabinW: 1.6, cabinH: 0.5, cabinL: 2.0, wheelR: 0.33, wheelW: 0.25 },
building: { w: 6, h: 9, d: 6, parapet: 0.3, doorW: 1.2, doorH: 2.4 },
tree: { trunkH: 2.6, trunkR: 0.16, branchL: 1.3, branchR: 0.06 },
rubble: { pieces: 7, min: 0.25, max: 0.8, spread: 1.1 },
smoke: { w: 3, h: 8 },
lamppost: { h: 4.5, r: 0.07, armL: 0.9, headW: 0.5, headH: 0.18, headD: 0.3 },
},
apc: { w: TROOPS.apc.width, l: TROOPS.apc.length, h: 1.0, turretW: 1.1, turretH: 0.45, gunL: 1.4, gunR: 0.07, wheelR: 0.45, wheelW: 0.3 },
drone: { bodyW: 0.5, bodyH: 0.16, bodyD: 0.5, armL: 0.55, rotorR: 0.55, gunL: 0.35 },




troopExtras: { palletH: 0.1, crateW: 0.62, palletW: 0.7, ringIn: 0.42, ringOut: 0.6, ringY: 0.03, ringOpacity: 0.5, sniperRing: 1.1, ledEmissive: 2.0, discOpacity: 0.15, discR: 0.5 },
rocket: { r: 0.09, bodyL: 0.5, noseL: 0.25, finL: 0.14 },
crate: { seam: 0.06 },
coin: { r: 0.22, h: 0.05, segments: 14, rim: 0.03 },
gate: { footW: 0.34, footH: 0.08, capH: 0.1, braceH: 0.16, lampW: 0.3, lampH: 0.08, chevLen: 0.46, chevW: 0.09, chevD: 0.1, chevRows: [1.3, 1.95, 2.6], chevAngle: 0.6 },
tracerThickness: 0.04,
shard: { w: 0.5, h: 0.4, d: 0.05 },
marker: 0.02,
});


const _color = new Color();
const _q = new Quaternion();
const _m4 = new Matrix4();
const _va = new Vector3();
const _up = new Vector3(0, 1, 0);
const _rubbleRng = new Rng(hashString('models.rubble'));






function box(w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
const g = new BoxGeometry(w, h, d);
if (rx !== 0) g.rotateX(rx);
if (ry !== 0) g.rotateY(ry);
if (rz !== 0) g.rotateZ(rz);
g.translate(x, y, z);
return g;
}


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


function rotAbout(g, px, py, pz, rx = 0, ry = 0, rz = 0) {
g.translate(-px, -py, -pz);
if (rx !== 0) g.rotateX(rx);
if (ry !== 0) g.rotateY(ry);
if (rz !== 0) g.rotateZ(rz);
g.translate(px, py, pz);
return g;
}


function cyl(rTop, rBot, h, seg_, x, y, z, rx = 0, ry = 0, rz = 0, open = false) {
const g = new CylinderGeometry(rTop, rBot, h, seg_, 1, open);
if (rx !== 0) g.rotateX(rx);
if (ry !== 0) g.rotateY(ry);
if (rz !== 0) g.rotateZ(rz);
g.translate(x, y, z);
return g;
}


function sphere(r, ws, hs, x, y, z, thetaLen = Math.PI) {
const g = new SphereGeometry(r, ws, hs, 0, Math.PI * 2, 0, thetaLen);
g.translate(x, y, z);
return g;
}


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


function P(geo, part, pivot, hex, emis = false, tag = TAG.NONE) {
return { geo, part, pivot, hex, emis, tag };
}


function linearVec(hex, k) {
_color.setHex(hex);
return new Vector3(_color.r * k, _color.g * k, _color.b * k);
}


function fillColor(arr, hex) {
_color.setHex(hex);
for (let i = 0; i < arr.length; i += 3) { arr[i] = _color.r; arr[i + 1] = _color.g; arr[i + 2] = _color.b; }
}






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


function colorize(geo, hex) {
const n = geo.attributes.position.count;
const col = new Float32Array(n * 3);
fillColor(col, hex);
geo.setAttribute('color', new Float32BufferAttribute(col, 3));
return geo;
}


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


export function mergeTagged(geos, label) { return mergeAll(geos, label); }


function mergeParts(parts, label) {
const geos = new Array(parts.length);
for (let i = 0; i < parts.length; i++) {
const p = parts[i];
geos[i] = tagPart(p.geo, p.part, p.pivot, p.hex, p.emis, p.tag || TAG.NONE);
}
return mergeAll(geos, label);
}


function mergeProps(entries, label) {
const geos = new Array(entries.length);
for (let i = 0; i < entries.length; i++) geos[i] = colorize(entries[i].geo, entries[i].hex);
return mergeAll(geos, label);
}


function partsTop(parts) {
let top = 0;
for (let i = 0; i < parts.length; i++) {
const g = parts[i].geo;
g.computeBoundingBox();
if (g.boundingBox.max.y > top) top = g.boundingBox.max.y;
}
return top;
}


function scaleParts(parts, s) {
if (s === 1) return parts;
for (let i = 0; i < parts.length; i++) {
const p = parts[i];
p.geo.scale(s, s, s);
p.pivot = [p.pivot[0] * s, p.pivot[1] * s, p.pivot[2] * s];
}
return parts;
}


function flipParts(parts) {
for (let i = 0; i < parts.length; i++) {
const p = parts[i];
p.geo.rotateY(Math.PI);
p.pivot = [-p.pivot[0], p.pivot[1], -p.pivot[2]];
}
return parts;
}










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
const recvZ0 = r.recvZ + r.recvL / 2;
const recvZ1 = r.recvZ - r.recvL / 2;
out.push(P(box(r.recvW, r.recvH, r.recvL, x, y, r.recvZ), PART.RIFLE, pivot, hex));
out.push(P(box(r.recvW * 0.9, r.stockH, r.stockL, x, y - 0.012, recvZ0 + r.stockL / 2), PART.RIFLE, pivot, hex));
if (variant === 'flamer') {
out.push(P(cyl(r.flamerR, r.flamerR * 0.8, r.flamerL, 7, x, y + 0.005, recvZ1 - r.flamerL / 2, Math.PI / 2), PART.RIFLE, pivot, t.flamerTank));
out.push(P(box(0.035, 0.035, 0.24, x + 0.05, y - 0.04, r.recvZ + 0.06), PART.RIFLE, pivot, hex));
return out;
}
out.push(P(box(0.04, r.magH, 0.055, x, y - r.recvH / 2 - r.magH / 2 + 0.01, r.recvZ - 0.03), PART.RIFLE, pivot, hex));
out.push(P(box(r.recvW + 0.008, r.guardH, r.guardL, x, y + 0.004, recvZ1 - r.guardL / 2), PART.RIFLE, pivot, PALETTE.soldier.webbing));
const barrelL = variant === 'sniper' ? r.barrelL + r.sniperExtra : r.barrelL;
out.push(P(box(r.barrelS, r.barrelS, barrelL, x, y + 0.012, recvZ1 - r.guardL - barrelL / 2), PART.RIFLE, pivot, hex));
if (variant === 'sniper') {
out.push(P(box(r.scopeS, r.scopeS, r.scopeL, x, y + r.recvH / 2 + r.scopeS / 2 + 0.01, r.recvZ - 0.02), PART.RIFLE, pivot, hex));
}
return out;
}


function weaponTip(variant, out) {
const r = DIMS.rifle;
const recvZ1 = r.recvZ - r.recvL / 2;
out.x = r.x;
if (variant === 'flamer') { out.y = r.y + 0.005; out.z = recvZ1 - r.flamerL; return out; }
const barrelL = variant === 'sniper' ? r.barrelL + r.sniperExtra : r.barrelL;
out.y = r.y + 0.012; out.z = recvZ1 - r.guardL - barrelL;
return out;
}


function soldierArm(parts, side, elbow, hand, sleeveHex, skinHex) {
const d = DIMS.soldier;
const part = side < 0 ? PART.ARM_L : PART.ARM_R;
const sh = [side * d.shoulderHalf, d.shoulderY, 0];
const pre = -SQUAD.limb.uArmRest;
const geos = [
{ g: seg(sh, elbow, d.armW, d.armD, d.armW * 0.5), hex: sleeveHex },
{ g: seg(elbow, hand, d.armW * 0.92, d.armD * 0.92, d.armW * 0.4), hex: sleeveHex },
{ g: box(d.handS, d.handS, d.handS, hand[0], hand[1], hand[2]), hex: skinHex },
];
for (let i = 0; i < geos.length; i++) {
rotAbout(geos[i].g, sh[0], sh[1], sh[2], pre);
parts.push(P(geos[i].g, part, sh, geos[i].hex));
}
}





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
parts.push(P(box(d.torsoW + 0.02, d.rigH, d.torsoD + 0.03, 0, top - d.rigH / 2 - 0.06, -0.004), PART.TORSO, torsoPiv, rig));
parts.push(P(box(d.torsoW + 0.02, d.beltH, d.torsoD + 0.02, 0, hipY + d.beltH / 2 + 0.01, 0), PART.TORSO, torsoPiv, rig));
for (let s = -1; s <= 1; s += 2) {

parts.push(P(box(d.padW, d.padH, d.padD, s * (d.shoulderHalf - 0.03), top - d.padH / 2 + 0.02, 0), PART.TORSO, torsoPiv, uniform, false, TAG.SHOULDER));
parts.push(P(box(0.05, 0.02, d.torsoD + 0.02, s * 0.07, top + 0.005, 0), PART.TORSO, torsoPiv, rig, false, TAG.SHOULDER));
}
const packY = top - d.pack.h / 2 - 0.04, packZ = d.torsoD / 2 + d.pack.d / 2 - 0.01;
if (hasPack) parts.push(P(box(d.pack.w, d.pack.h, d.pack.d, 0, packY, packZ), PART.TORSO, torsoPiv, pack));
if (variant === 'soldier' && c.accent !== undefined) {

parts.push(P(cyl(0.048, 0.048, d.pack.w + 0.03, 6, 0, packY + d.pack.h / 2 + 0.04, packZ, 0, 0, Math.PI / 2), PART.TORSO, torsoPiv, c.accent));
}
if (variant === 'flamer') {

for (let s = -1; s <= 1; s += 2) {
parts.push(P(cyl(0.065, 0.065, 0.36, 8, s * 0.07, top - 0.2, d.torsoD / 2 + 0.07), PART.TORSO, torsoPiv, t.flamerTank));
parts.push(P(sphere(0.065, 8, 3, s * 0.07, top - 0.02, d.torsoD / 2 + 0.07, Math.PI / 2), PART.TORSO, torsoPiv, t.flamerTank));
}
parts.push(P(box(0.24, 0.045, 0.05, 0, top - 0.33, d.torsoD / 2 + 0.07), PART.TORSO, torsoPiv, c.rifle));
}
const headPiv = [0, top, 0];
const headY = top + d.neckGap + d.headS / 2;
parts.push(P(box(d.headS, d.headS, d.headS, 0, headY, 0), PART.HEAD, headPiv, c.skin));
parts.push(P(sphere(d.helmetR, 8, 3, 0, headY + 0.02, 0.005, Math.PI / 2), PART.HEAD, headPiv, helmet, false, TAG.HELM_DOME));
parts.push(P(cyl(d.brimR, d.brimR, d.brimH, 8, 0, headY + 0.02, 0.005), PART.HEAD, headPiv, helmet, false, TAG.HELM_BRIM));
const sleeve = variant === 'medic' ? t.medic : uniform;
soldierArm(parts, 1, d.elbowR, d.handR, sleeve, c.skin);
soldierArm(parts, -1, d.elbowL, d.handL, sleeve, c.skin);
const w = weaponParts(variant);
for (let i = 0; i < w.length; i++) parts.push(w[i]);
return parts;
}






function lightSoldierParts() {
const d = DIMS.soldier;
const reshape = (g, make) => {
g.computeBoundingBox();
const out = make(g.boundingBox.getCenter(new Vector3()), g.boundingBox.getSize(new Vector3()));
g.dispose();
return out;
};

const leg = (g) => {
const p = g.attributes.position;
for (let i = 0; i < p.count; i++) if (p.getY(i) > d.hipY / 2) p.setY(i, p.getY(i) + 0.085);
return boxFaces(g, 51);
};
const bedroll = (g) => reshape(g, (c, s) => new CylinderGeometry(s.z / 2, s.z / 2, s.x, 3, 1, false, -Math.PI / 3, Math.PI)
.rotateZ(Math.PI / 2).translate(c.x, c.y, c.z));
const dome = (g) => reshape(g, (c, s) => {
const out = sphere(d.helmetR, 8, 2, 0, 0, 0, Math.PI / 2), p = out.attributes.position;
for (let i = 9; i < 18; i++) p.setXYZ(i, p.getX(i) * 1.03, p.getY(i) * 1.03, p.getZ(i) * 1.03);
return out.translate(c.x, c.y - s.y / 2, c.z);
});
const brim = (g) => reshape(g, (c) => {
const out = cyl(d.brimR - 0.02, d.brimR, d.brimH, 8, c.x, c.y, c.z, 0, 0, 0, true);
for (let i = 0; i < 9; i++) out.attributes.normal.setXYZ(i, 0, 1, 0);
return out;
});

const light = [
leg, 54, leg, 53,
55, 55, 55,
54, 4, 53, 4,
23, bedroll,
55, dome, brim,
43, 16, 0, 58, 50, 4,
5, 0, 0, 5, 4,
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





function bipedZombieParts(d, col) {
const parts = [];
const legTop = d.legLen;
for (let s = -1; s <= 1; s += 2) {
const part = s < 0 ? PART.LEG_L : PART.LEG_R;
const piv = [s * d.hipHalf, legTop, 0];
parts.push(P(box(d.legW, d.legLen, d.legD, s * d.hipHalf, d.legLen / 2, 0), part, piv, col.cloth));
parts.push(P(box(d.legW + 0.02, 0.08, d.legD + 0.08, s * d.hipHalf, 0.04, -0.04), part, piv, col.skin));
}
const h = d.hunch;
const torsoPiv = [0, legTop, 0];
const torso = box(d.torsoW, d.torsoH, d.torsoD, 0, legTop + d.torsoH / 2, 0);
rotAbout(torso, 0, legTop, 0, h);
parts.push(P(torso, PART.TORSO, torsoPiv, col.cloth));
const chest = box(d.torsoW * 0.7, d.torsoH * 0.35, 0.03, 0.03, legTop + d.torsoH * 0.62, -d.torsoD / 2 - 0.01);
rotAbout(chest, 0, legTop, 0, h);
parts.push(P(chest, PART.TORSO, torsoPiv, col.skin));
for (let s = -1; s <= 1; s += 2) {
parts.push(P(box(0.12, 0.18, 0.04, s * 0.1, legTop - 0.08, -d.torsoD / 2), PART.TORSO, torsoPiv, col.cloth));
}
const ch = Math.cos(h), sh = Math.sin(h);
const dyS = d.torsoH - 0.05;
const shoulderY = legTop + dyS * ch, shoulderZ = dyS * sh;
for (let s = -1; s <= 1; s += 2) {
const part = s < 0 ? PART.ARM_L : PART.ARM_R;
const px = s * d.shoulderHalf;
const piv = [px, shoulderY, shoulderZ];
parts.push(P(box(d.armW, d.armLen - 0.1, d.armD, px, shoulderY - (d.armLen - 0.1) / 2, shoulderZ), part, piv, col.skin));
parts.push(P(box(0.1, 0.1, 0.1, px, shoulderY - d.armLen + 0.05, shoulderZ), part, piv, col.skin));
parts.push(P(box(d.armW + 0.04, 0.14, d.armD + 0.04, px, shoulderY - 0.06, shoulderZ), part, piv, col.cloth));
}
const ny = legTop + d.torsoH * ch, nz = d.torsoH * sh;
const headPiv = [0, ny, nz];
const headY = ny + d.headH / 2 + 0.02, headZ = nz - 0.04;
parts.push(P(box(d.headW, d.headH, d.headD, 0, headY, headZ), PART.HEAD, headPiv, col.skin));
parts.push(P(box(d.headW + 0.02, 0.06, d.headD * 0.5, 0, headY + d.headH / 2 - 0.02, headZ + d.headD * 0.2), PART.HEAD, headPiv, col.cloth));
for (let s = -1; s <= 1; s += 2) {
parts.push(P(box(0.05, 0.04, 0.02, s * 0.055, headY + 0.03, headZ - d.headD / 2), PART.HEAD, headPiv, col.eyes, true));
}
parts.push(P(box(d.headW * 0.75, 0.06, d.headD * 0.6, 0, ny + 0.02, headZ - 0.04), PART.JAW, [0, ny + 0.05, headZ + d.headD * 0.3], col.skin));
return parts;
}


function crawlerParts() {
const d = DIMS.crawler;
const col = PALETTE.zombie.crawler;
const parts = [];
const bodyPiv = [0, d.bodyY, 0];
parts.push(P(box(d.bodyW, d.bodyH, d.bodyD, 0, d.bodyY, 0), PART.TORSO, bodyPiv, col.cloth));
parts.push(P(box(d.bodyW * 0.5, 0.06, d.bodyD * 0.8, 0, d.bodyY + d.bodyH / 2 + 0.02, 0.02), PART.TORSO, bodyPiv, col.skin));
for (let k = 0; k < 3; k++) {
parts.push(P(box(0.07, 0.05, 0.07, 0, d.bodyY + d.bodyH / 2 + 0.06, -0.18 + k * 0.17), PART.TORSO, bodyPiv, col.skin));
}
const headZ = -d.bodyD / 2 - d.headD / 2 + 0.04;
const headPiv = [0, d.bodyY, -d.bodyD / 2];
parts.push(P(box(d.headW, d.headH, d.headD, 0, d.bodyY + 0.02, headZ), PART.HEAD, headPiv, col.skin));
for (let s = -1; s <= 1; s += 2) {
parts.push(P(box(0.05, 0.04, 0.02, s * 0.06, d.bodyY + 0.06, headZ - d.headD / 2), PART.HEAD, headPiv, col.eyes, true));
}
parts.push(P(box(d.headW * 0.8, 0.05, d.headD * 0.6, 0, d.bodyY - 0.08, headZ - 0.03), PART.JAW, [0, d.bodyY - 0.05, headZ + d.headD * 0.3], col.skin));
for (let s = -1; s <= 1; s += 2) {
const part = s < 0 ? PART.LEG_L : PART.LEG_R;
const px = s * d.hipHalf;
const piv = [px, d.bodyY, d.hipZ];
parts.push(P(box(d.legW, d.legLen, d.legW, px, d.bodyY - d.legLen / 2, d.hipZ), part, piv, col.cloth));
parts.push(P(box(d.legW + 0.02, 0.06, 0.16, px, 0.03, d.hipZ - 0.02), part, piv, col.skin));
}
const preRot = -ZOMBIES.crawler.limb.uArmRest;
for (let s = -1; s <= 1; s += 2) {
const part = s < 0 ? PART.ARM_L : PART.ARM_R;
const px = s * d.shoulderHalf;
const piv = [px, d.bodyY, d.shoulderZ];
const arm = box(d.armW, d.armLen, d.armW, px, d.bodyY - d.armLen / 2, d.shoulderZ);
const hand = box(d.armW + 0.02, 0.06, 0.14, px, 0.03, d.shoulderZ - 0.02);
rotAbout(arm, px, d.bodyY, d.shoulderZ, preRot);
rotAbout(hand, px, d.bodyY, d.shoulderZ, preRot);
parts.push(P(arm, part, piv, col.skin));
parts.push(P(hand, part, piv, col.skin));
}
return parts;
}


function bruteParts() {
const d = DIMS.brute;
const col = PALETTE.zombie.brute;
const parts = [];
const legTop = d.legLen;
for (let s = -1; s <= 1; s += 2) {
const part = s < 0 ? PART.LEG_L : PART.LEG_R;
const px = s * d.hipHalf;
const piv = [px, legTop, 0];
parts.push(P(box(d.legW, d.legLen - d.footH, d.legD, px, d.footH + (d.legLen - d.footH) / 2, 0), part, piv, col.skin));
parts.push(P(box(d.legW + 0.06, d.footH, d.legD + 0.14, px, d.footH / 2, -0.05), part, piv, col.cloth));
}
const torsoPiv = [0, legTop, 0];
parts.push(P(box(d.torsoW, d.torsoH, d.torsoD, 0, legTop + d.torsoH / 2, 0), PART.TORSO, torsoPiv, col.skin));
parts.push(P(box(d.torsoW * 0.9, 0.3, d.torsoD + 0.04, 0, legTop + 0.12, 0), PART.TORSO, torsoPiv, col.cloth));
for (let s = -1; s <= 1; s += 2) {
parts.push(P(box(0.42, 0.34, 0.08, s * 0.26, legTop + d.torsoH * 0.72, -d.torsoD / 2 - 0.02), PART.TORSO, torsoPiv, col.muscle));
}
parts.push(P(box(0.7, 0.4, 0.1, 0, legTop + 0.36, -d.torsoD / 2 - 0.03), PART.TORSO, torsoPiv, col.skin));
parts.push(P(box(0.55, 0.2, 0.42, 0, legTop + d.torsoH + 0.08, 0.05), PART.TORSO, torsoPiv, col.muscle));
const shoulderY = legTop + d.torsoH - 0.1;
for (let s = -1; s <= 1; s += 2) {
const part = s < 0 ? PART.ARM_L : PART.ARM_R;
const px = s * d.shoulderHalf;
const piv = [px, shoulderY, 0];
parts.push(P(box(0.4, 0.3, 0.4, px, shoulderY + 0.05, 0), part, piv, col.skin));
parts.push(P(box(d.armW, d.armLen * 0.5, d.armD, px, shoulderY - d.armLen * 0.25, 0), part, piv, col.skin));
parts.push(P(box(d.armW + 0.08, d.armLen * 0.45, d.armD + 0.08, px, shoulderY - d.armLen * 0.72, 0), part, piv, col.muscle));
parts.push(P(box(d.fist, d.fist, d.fist, px, shoulderY - d.armLen - 0.05, 0), part, piv, col.skin));
}
const ny = legTop + d.torsoH + 0.1;
const headPiv = [0, ny, 0];
const headY = ny + d.headH / 2, headZ = -0.08;
parts.push(P(box(d.headW, d.headH, d.headD, 0, headY, headZ), PART.HEAD, headPiv, col.skin));
parts.push(P(box(d.headW + 0.04, 0.08, 0.1, 0, headY + 0.1, headZ - d.headD / 2 + 0.02), PART.HEAD, headPiv, col.skin));
for (let s = -1; s <= 1; s += 2) {
parts.push(P(box(0.08, 0.05, 0.02, s * 0.09, headY + 0.04, headZ - d.headD / 2), PART.HEAD, headPiv, col.eyes, true));
}
parts.push(P(box(0.3, 0.1, 0.26, 0, ny + 0.02, headZ - 0.06), PART.JAW, [0, ny + 0.06, headZ + d.headD * 0.3], col.skin));
return parts;
}


function spitterParts() {
const d = DIMS.spitter;
const col = PALETTE.zombie.spitter;
const parts = [];
const legTop = d.legLen;
for (let s = -1; s <= 1; s += 2) {
const part = s < 0 ? PART.LEG_L : PART.LEG_R;
const px = s * d.hipHalf;
const piv = [px, legTop, 0];
parts.push(P(box(d.legW, d.legLen, d.legD, px, d.legLen / 2, 0), part, piv, col.cloth));
parts.push(P(box(0.14, 0.07, 0.22, px, 0.035, -0.04), part, piv, col.skin));
}
const torsoPiv = [0, legTop, 0];
parts.push(P(sphere(d.bellyR, 8, 6, 0, legTop + 0.3, -0.06), PART.TORSO, torsoPiv, col.skin));
parts.push(P(box(d.chestW, d.chestH, d.chestD, 0, legTop + 0.62, 0), PART.TORSO, torsoPiv, col.cloth));
parts.push(P(sphere(d.sacR, 6, 4, 0.12, legTop + 0.6, 0.3), PART.TORSO, torsoPiv, col.sacs, true));
parts.push(P(sphere(d.sacR, 6, 4, -0.1, legTop + 0.45, 0.32), PART.TORSO, torsoPiv, col.sacs, true));
parts.push(P(sphere(d.sacR * 0.8, 6, 4, 0.02, legTop + 0.3, 0.34), PART.TORSO, torsoPiv, col.sacs, true));
const shoulderY = legTop + 0.74;
for (let s = -1; s <= 1; s += 2) {
const part = s < 0 ? PART.ARM_L : PART.ARM_R;
const px = s * d.shoulderHalf;
const piv = [px, shoulderY, 0];
parts.push(P(box(d.armW, d.armLen - 0.08, d.armD, px, shoulderY - (d.armLen - 0.08) / 2, 0), part, piv, col.skin));
parts.push(P(box(0.08, 0.08, 0.08, px, shoulderY - d.armLen + 0.04, 0), part, piv, col.skin));
}
const ny = legTop + 0.78;
const headPiv = [0, ny, 0];
const headY = ny + d.headH / 2, headZ = -0.04;
parts.push(P(box(d.headW, d.headH, d.headD, 0, headY, headZ), PART.HEAD, headPiv, col.skin));
for (let s = -1; s <= 1; s += 2) {
parts.push(P(box(0.06, 0.04, 0.02, s * 0.06, headY + 0.03, headZ - d.headD / 2), PART.HEAD, headPiv, col.eyes, true));
parts.push(P(sphere(0.08, 6, 4, s * 0.14, ny + 0.06, headZ - 0.02), PART.HEAD, headPiv, col.sacs, true));
}
parts.push(P(box(0.18, 0.07, 0.16, 0, ny + 0.02, headZ - 0.04), PART.JAW, [0, ny + 0.05, headZ + d.headD * 0.3], col.skin));
return parts;
}





function characterParts(classId) {
if (SOLDIER_CLASSES[classId]) return soldierParts(classId);
if (classId === 'survivor') return survivorParts();
if (classId === 'soldierLight') return lightSoldierParts();
if (!ZOMBIE_CLASSES[classId]) throw new Error('models: unknown character class "' + classId + '"');
const parts = rawZombieParts(classId);
const top = partsTop(parts);
return scaleParts(parts, top > 0 ? ZOMBIES[classId].height / top : 1);
}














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
geos.push(box(f.postW, f.postH, f.postW, s * postX, f.postH / 2, 0));
geos.push(box(g.footW, g.footH, g.footW, s * postX, g.footH / 2, 0));
geos.push(box(f.postW * 1.5, g.capH, f.postW * 1.5, s * postX, barY + f.postW / 2 + g.capH / 2, 0));
const gx = s * (postX - f.postW / 2 - g.braceH * 0.35);
geos.push(box(g.braceH * 1.2, f.postW * 0.5, f.postW * 0.7, gx, f.postH - g.braceH * 0.35, 0, 0, 0, s * Math.PI / 4));
for (let r = 0; r < g.chevRows.length; r++) {
const y = g.chevRows[r] - drop;
geos.push(box(g.chevLen, g.chevW, g.chevD, s * postX - dx, y, chevZ, 0, 0, g.chevAngle));
geos.push(box(g.chevLen, g.chevW, g.chevD, s * postX + dx, y, chevZ, 0, 0, -g.chevAngle));
}
}
geos.push(box(f.barW, f.postW + 0.02, f.postW + 0.02, 0, barY, 0));
for (let s = -1; s <= 1; s += 2) {
geos.push(box(g.lampW, g.lampH, f.postW * 0.8, s * f.barW * 0.18, barY + f.postW / 2 + g.lampH / 2, 0));
}
return mergeAll(geos, 'gateFrame');
}


function buildCrate() {
const s = PICKUPS.crate.size;
const t = DIMS.crate.seam;
const h = s / 2;
const body = PALETTE.props.sandbag[1];
const seam = PALETTE.ui.primary;
const entries = [{ geo: box(s - 0.02, s - 0.02, s - 0.02, 0, h, 0), hex: body }];
for (let a = -1; a <= 1; a += 2) {
for (let b = -1; b <= 1; b += 2) {
entries.push({ geo: box(t, s, t, a * h, h, b * h), hex: seam });
entries.push({ geo: box(s, t, t, 0, h + a * h, b * h), hex: seam });
entries.push({ geo: box(t, t, s, a * h, h + b * h, 0), hex: seam });
}
}
entries.push({ geo: box(s * 0.5, 0.02, s * 0.5, 0, s + 0.005, 0), hex: seam });
return mergeProps(entries, 'crate');
}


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


function buildCar() {
const d = DIMS.props.car;
const c = PALETTE.props;
const bodyHex = c.car[2];
const y0 = d.wheelR;
const entries = [
{ geo: box(d.w, d.h, d.l, 0, y0 + d.h / 2, 0), hex: bodyHex },
{ geo: box(d.cabinW, d.cabinH, d.cabinL, 0, y0 + d.h + d.cabinH / 2 - 0.02, -0.2), hex: c.glass },
{ geo: box(d.cabinW + 0.04, 0.06, d.cabinL + 0.04, 0, y0 + d.h + d.cabinH, -0.2), hex: bodyHex },
{ geo: box(d.w + 0.06, 0.16, 0.14, 0, y0 + 0.14, -d.l / 2 - 0.05), hex: c.rust },
{ geo: box(d.w + 0.06, 0.16, 0.14, 0, y0 + 0.14, d.l / 2 + 0.05), hex: c.rust },
{ geo: box(d.w * 0.5, 0.08, 0.4, 0.25, y0 + d.h + 0.02, d.l / 2 - 0.5, 0, 0, 0.3), hex: c.rust },
];
for (let sx = -1; sx <= 1; sx += 2) {
for (let sz = -1; sz <= 1; sz += 2) {
entries.push({ geo: cyl(d.wheelR, d.wheelR, d.wheelW, 8, sx * (d.w / 2 - 0.02), d.wheelR, sz * (d.l / 2 - 0.8), 0, 0, Math.PI / 2), hex: c.tyre });
}
}
return mergeProps(entries, 'car');
}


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
{ geo: box(hullW, d.h * 0.7, d.l * 0.25, 0, y0 + d.h * 0.42, -d.l * 0.42, 0.5), hex: c.apc },
{ geo: box(hullW + 0.02, 0.1, d.l * 0.2, 0, y0 + d.h * 0.62, -d.l * 0.44, 0.5), hex: line },
{ geo: box(d.turretW, d.turretH, d.turretW * 0.9, 0, roofY + d.turretH / 2, 0.2), hex: c.apc },
{ geo: box(d.turretW + 0.06, 0.05, d.turretW * 0.9 + 0.06, 0, roofY + d.turretH, 0.2), hex: line },
{ geo: cyl(0.2, 0.2, 0.08, 10, 0.18, roofY + d.turretH + 0.05, 0.32), hex: s.webbing },
{ geo: cyl(d.gunR, d.gunR, d.gunL, 8, 0, roofY + d.turretH * 0.6, 0.2 - d.turretW * 0.45 - d.gunL / 2, Math.PI / 2), hex: s.rifle },
{ geo: cyl(d.gunR * 1.8, d.gunR * 1.8, 0.25, 8, 0, roofY + d.turretH * 0.6, 0.2 - d.turretW * 0.45 - 0.1, Math.PI / 2), hex: s.rifle },
{ geo: box(0.06, 0.9, 0.06, -hullW * 0.4, roofY + 0.45, rearZ - 0.25), hex: s.rifle },
{ geo: box(0.9, 0.03, 0.62, 0, roofY + 0.015, rearZ - 0.62), hex: PALETTE.ui.primary },
{ geo: box(0.42, 0.05, 0.42, -0.42, roofY + 0.025, -0.55), hex: s.webbing },
{ geo: box(0.36, 0.05, 0.36, 0.45, roofY + 0.025, rearZ - 0.62), hex: s.webbing },

{ geo: box(hullW * 0.62, d.h * 0.8, 0.05, 0, y0 + d.h * 0.45, rearZ + 0.02), hex: s.webbing },
{ geo: box(0.03, d.h * 0.8, 0.07, 0, y0 + d.h * 0.45, rearZ + 0.03), hex: line },
{ geo: box(0.12, 0.04, 0.06, -0.14, y0 + d.h * 0.45, rearZ + 0.06), hex: s.rifle },
{ geo: box(0.12, 0.04, 0.06, 0.14, y0 + d.h * 0.45, rearZ + 0.06), hex: s.rifle },
{ geo: box(0.12, 0.1, 0.04, -hullW * 0.42, y0 + d.h * 0.8, rearZ + 0.02), hex: PALETTE.props.barricadeRed },
{ geo: box(0.12, 0.1, 0.04, hullW * 0.42, y0 + d.h * 0.8, rearZ + 0.02), hex: PALETTE.props.barricadeRed },
{ geo: box(0.16, 0.36, 0.1, -hullW * 0.42, y0 + d.h * 0.3, rearZ + 0.06), hex: PALETTE.props.rust },
{ geo: box(0.16, 0.36, 0.1, hullW * 0.42, y0 + d.h * 0.3, rearZ + 0.06), hex: PALETTE.props.rust },
];

const lines = [-0.75, 0.0, 0.75];
for (let i = 0; i < lines.length; i++) entries.push({ geo: box(hullW + 0.01, 0.012, 0.04, 0, roofY + 0.006, lines[i]), hex: line });
for (let sx = -1; sx <= 1; sx += 2) {
entries.push({ geo: box(0.012, 0.04, hullL, sx * (hullW / 2 + 0.006), y0 + d.h * 0.7, zc), hex: line });
entries.push({ geo: box(d.wheelW + 0.1, 0.05, d.l * 0.9, sx * wheelX, d.wheelR * 2 + 0.05, -0.05), hex: c.apc });
entries.push({ geo: box(0.08, 0.16, d.l * 0.9, sx * (hullW / 2 + 0.03), y0 + 0.05, -0.05), hex: line });
}
return mergeProps(entries, 'apc');
}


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


function buildApcLights() {
const d = DIMS.apc;
return mergeAll([
box(0.34, 0.16, 0.08, -d.w * 0.28, 0, 0),
box(0.34, 0.16, 0.08, d.w * 0.28, 0, 0),
box(0.3, 0.1, 0.1, 0, d.h * 0.45 + d.turretH * 0.85, d.l * 0.5 + 0.2 - d.turretW * 0.45 - 0.06),
], 'apcLight');
}


function buildDroneBody() {
const d = DIMS.drone;
const c = PALETTE.troop;
const entries = [
{ geo: box(d.bodyW, d.bodyH, d.bodyD, 0, 0, 0), hex: c.drone },
{ geo: box(d.bodyW * 0.62, d.bodyH * 0.7, d.bodyD * 0.62, 0, d.bodyH * 0.62, 0), hex: PALETTE.soldier.rifle },
{ geo: box(d.bodyW * 1.04, 0.03, 0.08, 0, d.bodyH / 2 + 0.01, d.bodyD / 2 - 0.06), hex: PALETTE.ui.primary },
{ geo: box(0.08, 0.06, d.gunL, 0, -d.bodyH / 2 - 0.04, -d.bodyD / 2 - d.gunL / 2 + 0.08), hex: PALETTE.soldier.rifle },
{ geo: box(0.16, 0.1, 0.16, 0, -d.bodyH / 2 - 0.04, -d.bodyD / 2 + 0.06), hex: PALETTE.soldier.rifle },
];
for (let i = 0; i < 4; i++) {
const a = Math.PI / 4 + i * Math.PI / 2;
entries.push({ geo: box(d.armL, 0.06, 0.09, Math.cos(a) * d.armL / 2, 0, Math.sin(a) * d.armL / 2, 0, -a, 0), hex: c.drone });
entries.push({ geo: cyl(0.075, 0.075, 0.12, 8, Math.cos(a) * d.armL, 0.04, Math.sin(a) * d.armL), hex: PALETTE.soldier.rifle });
}
return mergeProps(entries, 'drone');
}


function buildDroneDiscs() {
const d = DIMS.drone;
const geos = [];
for (let i = 0; i < 4; i++) {
const a = Math.PI / 4 + i * Math.PI / 2;
geos.push(new CylinderGeometry(d.rotorR * DIMS.troopExtras.discR, d.rotorR * DIMS.troopExtras.discR, 0.01, 18).translate(Math.cos(a) * d.armL, 0, Math.sin(a) * d.armL));
}
return mergeAll(geos, 'droneDiscs');
}


function buildSniperCrate() {
const h = TROOPS.sniper.crateH;
const p = DIMS.troopExtras.palletH;
const cw = DIMS.troopExtras.crateW, pw = DIMS.troopExtras.palletW;
const body = PALETTE.props.sandbag[1];
const band = PALETTE.props.rust;
const entries = [
{ geo: box(pw, p * 0.35, pw, 0, p * 0.825, 0), hex: PALETTE.props.tree },
{ geo: box(cw, h, cw, 0, p + h / 2, 0), hex: body },
{ geo: box(cw + 0.02, 0.05, cw + 0.02, 0, p + h - 0.06, 0), hex: band },
{ geo: box(cw + 0.02, 0.05, cw + 0.02, 0, p + 0.08, 0), hex: band },
{ geo: box(cw * 0.55, 0.02, cw * 0.33, 0, p + h + 0.005, cw * 0.25), hex: PALETTE.ui.primary },
];
for (let i = -1; i <= 1; i++) entries.push({ geo: box(0.1, p * 0.65, pw, i * pw * 0.41, p * 0.325, 0), hex: PALETTE.props.tree });
return mergeProps(entries, 'sniperCrate');
}


function buildSniperLens() {
const r = DIMS.rifle;
const y = r.y + r.recvH / 2 + r.scopeS / 2 + 0.01, z = r.recvZ - 0.02;
return mergeAll([
box(r.scopeS * 1.15, r.scopeS * 1.15, 0.012, r.x, y, z - r.scopeL / 2 - 0.006),
box(r.scopeS * 1.05, r.scopeS * 1.05, 0.012, r.x, y, z + r.scopeL / 2 + 0.006),
box(r.scopeS * 0.4, 0.008, r.scopeL * 0.8, r.x, y + r.scopeS / 2 + 0.004, z),
], 'sniperLens');
}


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






function survivorParts() {
const d = DIMS.walker, c = ESCORT.look.survivor;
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



function buildTruckBody() {
const T = ESCORT.truck, k = ESCORT.look.truck;
const L = T.length, W = T.halfW * 2, nose = -L / 2, cabZ = nose + T.cabL / 2, bedL = L - T.cabL - 0.15, bedZ = L / 2 - bedL / 2;
const by = T.bedY, cabTop = 2.0;
const e = [
{ geo: box(W * 0.95, 0.32, L * 0.96, 0, 0.6, 0), hex: k.chassis },
{ geo: box(W, cabTop - 0.75, T.cabL, 0, 0.75 + (cabTop - 0.75) / 2, cabZ), hex: k.body },
{ geo: box(W * 0.9, 0.5, 0.06, 0, cabTop - 0.42, nose - 0.01), hex: k.glass },
{ geo: box(W + 0.02, 0.42, T.cabL * 0.6, 0, cabTop - 0.45, cabZ + 0.1), hex: k.glass },
{ geo: box(W + 0.03, 0.12, T.cabL, 0, 1.05, cabZ), hex: k.stripe },
{ geo: box(0.95, 0.04, 0.28, 0, cabTop + 0.02, cabZ), hex: k.stripe },
{ geo: box(0.28, 0.04, 0.95, 0, cabTop + 0.02, cabZ), hex: k.stripe },
{ geo: box(W * 0.8, 0.3, 0.06, 0, 0.82, nose - 0.04), hex: k.chassis },
{ geo: box(W + 0.06, 0.2, 0.18, 0, 0.5, nose - 0.08), hex: k.bumper },
{ geo: box(W + 0.06, 0.2, 0.18, 0, 0.5, L / 2 + 0.06), hex: k.bumper },
{ geo: box(W, 0.1, bedL, 0, by - 0.05, bedZ), hex: k.bed },
{ geo: box(W, 0.45, 0.08, 0, by + 0.22, L / 2 - 0.04), hex: k.body },
{ geo: box(W * 0.9, 0.08, 0.1, 0, by + 0.44, L / 2 - 0.04), hex: k.stripe },
{ geo: box(0.22, 0.12, 0.05, -W * 0.38, by + 0.1, L / 2 + 0.01), hex: k.tail },
{ geo: box(0.22, 0.12, 0.05, W * 0.38, by + 0.1, L / 2 + 0.01), hex: k.tail },
];
for (let s = -1; s <= 1; s += 2) {
e.push({ geo: box(0.08, 0.45, bedL, s * (W / 2 - 0.04), by + 0.22, bedZ), hex: k.body });
e.push({ geo: box(0.1, 0.06, bedL, s * (W / 2 - 0.04), by + 0.46, bedZ), hex: k.stripe });
for (let i = 0; i < 3; i++) e.push({ geo: box(0.1, 0.5, 0.08, s * (W / 2 - 0.04), by + 0.25, bedZ - bedL / 2 + 0.1 + i * (bedL - 0.2) / 2), hex: k.bumper });
e.push({ geo: box(0.3, 0.2, 1.1, s * (W / 2 + 0.02), 0.62, cabZ + 0.05), hex: k.chassis });
e.push({ geo: box(0.3, 0.2, 1.1, s * (W / 2 + 0.02), 0.62, bedZ + 0.4), hex: k.chassis });
}
return mergeProps(e, 'escortTruck');
}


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


function buildEscortPlate() {
const k = ESCORT.look.plate, e = [{ geo: box(0.06, 0.6, 1.4, 0, 0, 0), hex: k.sheet }];
for (let i = -1; i <= 1; i += 2) for (let j = -1; j <= 1; j += 2) e.push({ geo: box(0.08, 0.07, 0.07, 0, i * 0.22, j * 0.6), hex: k.rivet });
return mergeProps(e, 'escortPlate');
}


function buildEscortCheckpoint() {
const k = ESCORT.look.props, e = [];
for (let i = 0; i < 3; i++) e.push({ geo: box(1.6 - i * 0.3, 0.32, 0.6, 0, 0.16 + i * 0.3, 0), hex: i & 1 ? k.bag2 : k.bag });
e.push({ geo: cyl(0.05, 0.05, 3.6, 6, 0.5, 1.8, 0), hex: k.pole });
e.push({ geo: box(0.04, 0.6, 0.9, 0.5, 3.25, -0.45), hex: k.flag });
e.push({ geo: cyl(0.06, 0.06, 2.6, 6, -0.6, 1.3, 0.2), hex: k.pole });
e.push({ geo: box(0.4, 0.3, 0.25, -0.6, 2.7, 0.1, 0.4), hex: k.lamp });
return mergeProps(e, 'escortCheckpoint');
}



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
geo.gatePanel = new PlaneGeometry(panel.w, panel.h);
geo.crate = buildCrate();
geo.coin = buildCoin();
geo.rocket = buildRocket();
geo.glob = new IcosahedronGeometry(ZOMBIES.common.globRadius, 0);
geo.shard = new BoxGeometry(DIMS.shard.w, DIMS.shard.h, DIMS.shard.d);
geo.tracer = new BoxGeometry(DIMS.tracerThickness, DIMS.tracerThickness, FIRE.tracerLength);
geo.muzzle = new PlaneGeometry(FIRE.muzzleFlash.size, FIRE.muzzleFlash.size);
geo.quad = new PlaneGeometry(1, 1);
geo.barricade = buildBarricade();
geo.sandbags = buildSandbags();
geo.car = buildCar();
geo.building = buildBuilding();
geo.tree = buildTree();
geo.rubble = buildRubble();
geo.smoke = colorize(new PlaneGeometry(DIMS.props.smoke.w, DIMS.props.smoke.h).translate(0, DIMS.props.smoke.h / 2, 0), PALETTE.props.smoke[0]);
geo.lamppost = buildLamppost();
geo.blobDisc = new CircleGeometry(RENDER.blobShadow.radius, 12).rotateX(-Math.PI / 2);
geo.apc = buildApcBody();
geo.drone = buildDroneBody();

geo.apcWheels = buildApcWheels();
geo.apcLight = buildApcLights();
geo.droneDiscs = buildDroneDiscs();
geo.droneLed = new BoxGeometry(0.12, 0.05, 0.12);
geo.sniperCrate = buildSniperCrate();
geo.escortTruck = buildTruckBody();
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












const DP = DISTRICT_PROPS;
const NEAR_WHITE = 0.95;


function lin3(hex, k = 1) {
_color.setHex(hex);
return [_color.r * k, _color.g * k, _color.b * k];
}


function emis3(hex, gain) {
_color.setHex(hex);
return [1 + _color.r * gain, 1 + _color.g * gain, 1 + _color.b * gain];
}


function mix3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }


function indexed(geo) {
if (geo.index) return geo;
const n = geo.attributes.position.count;
const idx = n > 65535 ? new Uint32Array(n) : new Uint16Array(n);
for (let i = 0; i < n; i++) idx[i] = i;
geo.setIndex(new BufferAttribute(idx, 1));
return geo;
}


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


function hash3(x, y, z) {
const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
return s - Math.floor(s);
}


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


function blobDisc(rx, rz, seg, jit, y, rng) {
const g = new CircleGeometry(1, seg);
const p = g.attributes.position;
for (let i = 1; i < p.count; i++) {
const k = 1 + (rng.next() * 2 - 1) * jit;
p.setXY(i, p.getX(i) * rx * k, p.getY(i) * rz * k);
}
g.rotateX(-Math.PI / 2);
g.translate(0, y, 0);
return g;
}


function buildBarrier() {
const K = DP.barrier, C = K.colors;
const L = 3.0;

const prof = [[0.30, 0], [0.30, 0.075], [0.205, 0.33], [0.125, 1.0], [0.09, 1.07]];
const sh = new Shape();
sh.moveTo(-prof[0][0], 0);
for (let i = 0; i < prof.length; i++) sh.lineTo(prof[i][0], prof[i][1]);
for (let i = prof.length - 1; i >= 1; i--) sh.lineTo(-prof[i][0], prof[i][1]);
sh.closePath();
const body = new ExtrudeGeometry(sh, { depth: L, bevelEnabled: false, steps: 1, curveSegments: 1 });
body.translate(0, 0, -L / 2);
body.rotateY(Math.PI / 2);
const slope1 = Math.atan2(0.095, 0.255), slope2 = Math.atan2(0.08, 0.67);
const zAt = (y) => (y < 0.33 ? 0.30 - 0.095 * (y - 0.075) / 0.255 : 0.205 - 0.08 * (y - 0.33) / 0.67);
const entries = [
{ geo: body, hex: C.concrete },
{ geo: box(L + 0.004, 0.13, 2 * zAt(0.82) + 0.012, 0, 0.885, 0), hex: C.stripe, k: 0.92 },
{ geo: box(0.7, 0.07, 0.612, -0.6, 0.035, 0), hex: C.stain },
{ geo: box(0.55, 0.05, 0.612, 0.9, 0.03, 0), hex: C.stain, k: 0.9 },
];
const stains = [[-1.05, 0.2, 1, 0.55], [0.35, 0.16, -1, 0.4], [1.15, 0.24, 1, 0.3]];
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


function buildCones() {
const C = DP.cones.colors;
const entries = [];
const cones = [[-0.42, 0.28, 0], [0.28, 0.42, 0], [0.02, -0.36, 1]];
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
if (tipped) { g.translate(0, -0.2, 0); g.rotateZ(Math.PI / 2 - 0.12); g.translate(0, 0.2, 0); }
g.rotateY(i * 1.3);
g.translate(x, 0, z);
entries.push(parts[p]);
}
}
const dx = 0.46, dz = -0.12;
entries.push({ geo: cyl(0.29, 0.29, 0.9, 10, dx, 0.45, dz), hex: C.drum });
entries.push({ geo: cyl(0.295, 0.295, 0.1, 10, dx, 0.58, dz, 0, 0, 0, true), hex: C.band });
entries.push({ geo: cyl(0.295, 0.295, 0.1, 10, dx, 0.78, dz, 0, 0, 0, true), hex: C.band });
return mergeKind(entries, 'cones');
}


function buildBillboard() {
const C = DP.billboard.colors;
const entries = [];
for (let s = -1; s <= 1; s += 2) {
entries.push({ geo: box(0.08, 6.3, 0.3, s * 2.2, 3.15, -0.2), hex: C.post });
entries.push({ geo: box(0.32, 6.3, 0.06, s * 2.2, 3.15, -0.05), hex: C.post });
entries.push({ geo: box(0.32, 6.3, 0.06, s * 2.2, 3.15, -0.35), hex: C.post, k: 0.85 });
entries.push({ geo: box(0.08, 0.08, 1.2, s * 2.2, 5.2, -0.72, -0.75), hex: C.frame });
}
entries.push({ geo: box(6.6, 0.08, 0.9, 0, 6.2, 0.55), hex: C.frame });
entries.push({ geo: box(6.6, 0.05, 0.05, 0, 6.95, 0.98), hex: C.frame });
for (let j = -1; j <= 1; j++) entries.push({ geo: box(0.05, 0.75, 0.05, j * 3.2, 6.58, 0.98), hex: C.frame });
entries.push({ geo: box(6.8, 3.2, 0.25, 0, 8.0, 0), hex: C.frame });
entries.push({ geo: box(6.6, 3.0, 0.02, 0, 8.0, 0.135), hex: C.faded });
const blocks = [[-3.2, -1.2, 0], [-1.05, 1.3, 1], [1.45, 3.2, 2]];
for (let i = 0; i < blocks.length; i++) {
const [a, b, c] = blocks[i];
const h = i === 1 ? 2.2 : 2.6;
entries.push({ geo: box(b - a, h, 0.02, (a + b) / 2, 8.0 + (i === 1 ? 0.25 : 0), 0.15), hex: C.panel[c] });
}
return mergeKind(entries, 'billboard');
}


function buildTruck() {
const C = DP.truck.colors;
const W = [NEAR_WHITE, NEAR_WHITE, NEAR_WHITE];
const wr = 0.5;
const entries = [
{ geo: box(2.4, 2.25, 2.0, 0, 0.55 + 1.125, -3.4), rgb: W },
{ geo: box(2.5, 2.5, 6.4, 0, 0.7 + 1.25, 1.2), rgb: W },
{ geo: box(2.0, 0.2, 0.1, 0, 3.0, -2.4), rgb: W },
{ geo: box(2.1, 0.8, 0.04, 0, 2.25, -4.41), hex: C.glass },
{ geo: box(0.04, 0.6, 0.9, 1.21, 2.3, -3.6), hex: C.glass },
{ geo: box(0.04, 0.6, 0.9, -1.21, 2.3, -3.6), hex: C.glass },
{ geo: box(1.7, 0.45, 0.04, 0, 1.05, -4.41), hex: C.chassis },
{ geo: box(2.3, 0.25, 0.22, 0, 0.62, -4.45), hex: C.chassis },
{ geo: box(0.16, 0.22, 8.2, 0.55, 0.62, 0.1), hex: C.chassis },
{ geo: box(0.16, 0.22, 8.2, -0.55, 0.62, 0.1), hex: C.chassis },
{ geo: box(0.03, 2.3, 0.02, 0, 1.95, 4.41), hex: C.chassis },
{ geo: box(0.012, 1.1, 2.4, 1.256, 1.5, 2.0), hex: C.rust },
{ geo: box(0.012, 0.7, 1.4, -1.256, 1.2, -0.6), hex: C.rust },
];
const axles = [-3.0, 2.3, 3.45];
for (let a = 0; a < axles.length; a++) {
for (let s = -1; s <= 1; s += 2) entries.push({ geo: cyl(wr, wr, 0.3, 10, s * 1.05, wr, axles[a], 0, 0, Math.PI / 2), hex: C.tyre });
}
return mergeKind(entries, 'truck');
}


function buildNeon() {
const K = DP.neon, C = K.colors;
const t = 0.08, d = 0.24, cy = 3.8;
const [mag, cyan, amber] = C.tubes;
const e = (hex) => emis3(hex, K.emissive);
const entries = [
{ geo: cyl(0.05, 0.05, 5.3, 6, -0.72, 2.65, 0, 0, 0, 0, true), hex: C.pole },
{ geo: box(0.2, 0.2, 0.2, -0.72, 0.1, 0), hex: C.pole, k: 0.8 },
{ geo: box(0.2, 0.06, 0.06, -0.62, 4.75, 0), hex: C.pole },
{ geo: box(0.2, 0.06, 0.06, -0.62, 2.85, 0), hex: C.pole },
{ geo: box(1.2, 2.4, 0.2, 0, cy, 0), hex: C.box },

{ geo: box(1.04, t, d, 0, cy + 1.08, 0), rgb: e(mag) },
{ geo: box(1.04, t, d, 0, cy - 1.08, 0), rgb: e(mag) },
{ geo: box(t, 2.16, d, 0.49, cy, 0), rgb: e(mag) },
{ geo: box(t, 2.16, d, -0.49, cy, 0), rgb: e(mag) },
];
const strokes = [[0.62, 0.72], [0.46, 0.42], [0.66, 0.12], [0.38, -0.18]];
for (let i = 0; i < strokes.length; i++) entries.push({ geo: box(strokes[i][0], t, d, (i % 2 ? -0.08 : 0.04), cy + strokes[i][1], 0), rgb: e(cyan) });
entries.push({ geo: box(0.34, t, d, -0.06, cy - 0.62, 0, 0, 0, 0.6), rgb: e(amber) });
entries.push({ geo: box(0.34, t, d, 0.18, cy - 0.62, 0, 0, 0, -0.6), rgb: e(amber) });
return mergeKind(entries, 'neon');
}


function buildBarrel() {
const K = DP.barrel, C = K.colors;
const ooze = emis3(C.ooze, K.emissive);
const rng = new Rng(hashString('models.barrel'));
const entries = [{ geo: blobDisc(0.78, 0.72, 12, 0.11, 0.012, rng), rgb: ooze }];
const drums = [[-0.34, -0.22], [0.26, -0.34], [-0.44, 0.38]];
const r = 0.29, h = 0.88;
for (let i = 0; i < drums.length; i++) {
const [x, z] = drums[i];
entries.push({ geo: cyl(r, r, h, 10, x, h / 2, z), hex: C.drum[i % C.drum.length] });
entries.push({ geo: cyl(r + 0.006, r + 0.006, 0.05, 10, x, h * 0.3, z, 0, 0, 0, true), hex: C.band });
entries.push({ geo: cyl(r + 0.006, r + 0.006, 0.05, 10, x, h * 0.72, z, 0, 0, 0, true), hex: C.band });
const a = i * 2.1 + 0.4;
entries.push({ geo: box(0.2, 0.2, 0.02, x + Math.sin(a) * (r + 0.005), h * 0.5, z + Math.cos(a) * (r + 0.005), 0, a, 0), hex: C.hazard });
}

const tipped = [
{ geo: cyl(r, r, h, 10, 0, 0, 0, 0, 0, Math.PI / 2), hex: C.drum[1] },
{ geo: cyl(r + 0.006, r + 0.006, 0.05, 10, -0.12, 0, 0, 0, 0, Math.PI / 2, true), hex: C.band, k: 0.9 },
{ geo: box(0.03, 0.2, 0.16, h / 2 + 0.01, -0.02, 0), rgb: ooze },
];
for (let i = 0; i < tipped.length; i++) {
tipped[i].geo.rotateY(Math.PI / 4);
tipped[i].geo.translate(0.3, r, 0.3);
entries.push(tipped[i]);
}
return mergeKind(entries, 'barrel');
}


function buildContainer() {
const C = DP.container.colors;
const L = 6.06, H = 2.59, D = 2.44;
const body = 0.9, rib = 0.75;
const entries = [
{ geo: box(L - 0.04, H - 0.04, D, 0, H / 2, 0), rgb: [body, body, body] },
{ geo: box(0.03, H - 0.2, D * 0.46, L / 2 - 0.005, H / 2, D * 0.24), hex: C.door },
{ geo: box(0.03, H - 0.2, D * 0.46, L / 2 - 0.005, H / 2, -D * 0.24), hex: C.door, k: 0.9 },
{ geo: box(0.05, H - 0.3, 0.05, L / 2 + 0.01, H / 2, D * 0.1), hex: C.rib },
{ geo: box(0.05, H - 0.3, 0.05, L / 2 + 0.01, H / 2, -D * 0.1), hex: C.rib },
{ geo: box(L, 0.12, D + 0.02, 0, 0.06, 0), hex: C.rib },
{ geo: box(L, 0.08, D + 0.02, 0, H - 0.04, 0), hex: C.rib, k: 1.2 },
];
for (let i = 0; i < 10; i++) {
const x = -L / 2 + 0.45 + i * ((L - 0.9) / 9);
entries.push({ geo: box(0.12, H - 0.24, D + 0.03, x, H / 2, 0), rgb: [rib, rib, rib] });
}
return mergeKind(entries, 'container');
}


function buildSmokestack() {
const C = DP.smokestack.colors;
const top = DP.smokestack.smokeY, base = 1.2;
const r0 = 1.1, r1 = 0.8;
const rAt = (y) => r0 + (r1 - r0) * (y - base) / (top - base);
const entries = [
{ geo: box(2.8, base, 2.8, 0, base / 2, 0), hex: C.ladder, k: 0.9 },
{ geo: cyl(r1, r0, top - base, 10, 0, (top + base) / 2, 0), hex: C.brick },
{ geo: cyl(rAt(17.2) + 0.03, rAt(16.4) + 0.03, 0.8, 10, 0, 16.8, 0, 0, 0, 0, true), hex: C.band[0] },
{ geo: cyl(rAt(18.4) + 0.03, rAt(17.6) + 0.03, 0.8, 10, 0, 18.0, 0, 0, 0, 0, true), hex: C.band[1] },
{ geo: cyl(rAt(19.6) + 0.03, rAt(18.8) + 0.03, 0.8, 10, 0, 19.2, 0, 0, 0, 0, true), hex: C.band[0] },
{ geo: cyl(r1 + 0.12, r1 + 0.12, 0.5, 10, 0, top - 0.25, 0), hex: C.cap },
];
const lx0 = rAt(base) + 0.12, lx1 = rAt(top) + 0.12;
const lean = Math.atan2(lx0 - lx1, top - base);
for (let s = -1; s <= 1; s += 2) entries.push({ geo: box(0.05, top - base, 0.05, (lx0 + lx1) / 2, (top + base) / 2, s * 0.2, 0, 0, lean), hex: C.ladder });
for (let j = 0; j < 6; j++) {
const y = base + 1.5 + j * 3.0;
entries.push({ geo: box(0.04, 0.04, 0.4, rAt(y) + 0.12, y, 0), hex: C.ladder });
}
return mergeKind(entries, 'smokestack');
}


function buildPipe() {
const C = DP.pipe.colors;
const L = 6.0;
const entries = [
{ geo: cyl(0.22, 0.22, L, 10, 0, 1.2, 0.18, 0, 0, Math.PI / 2), hex: C.pipe[0] },
{ geo: cyl(0.32, 0.32, L, 10, 0, 1.9, -0.12, 0, 0, Math.PI / 2), hex: C.pipe[1] },
{ geo: cyl(0.235, 0.235, 0.5, 10, 1.1, 1.2, 0.18, 0, 0, Math.PI / 2, true), hex: C.rust },
{ geo: cyl(0.335, 0.335, 0.7, 10, -1.6, 1.9, -0.12, 0, 0, Math.PI / 2, true), hex: C.rust },
{ geo: box(0.06, 0.32, 0.06, 0.6, 2.36, -0.12), hex: C.support },
{ geo: cyl(0.22, 0.22, 0.05, 8, 0.6, 2.52, -0.12), hex: C.valve },
];
for (let s = -1; s <= 1; s += 2) {
const x = s * 2.4;
entries.push({ geo: box(0.14, 2.3, 0.14, x, 1.15, 0.4), hex: C.support });
entries.push({ geo: box(0.14, 2.3, 0.14, x, 1.15, -0.4), hex: C.support });
entries.push({ geo: box(0.12, 0.1, 0.94, x, 0.95, 0), hex: C.support });
entries.push({ geo: box(0.12, 0.1, 0.94, x, 1.55, 0), hex: C.support });
}
return mergeKind(entries, 'pipe');
}


function buildPuddle() {
const K = DP.puddle, C = K.colors;
const rng = new Rng(hashString('models.puddle'));
return mergeKind([
{ geo: blobDisc(0.8, 0.6, 14, 0.14, 0.01, rng), hex: C.rim },
{ geo: blobDisc(0.6, 0.44, 14, 0.18, 0.014, rng), rgb: emis3(C.ooze, K.emissive) },
], 'puddle');
}


function buildBurningWreck() {
const K = DP.burningWreck, C = K.colors;
const em = emis3(C.ember, K.emissive);
const y0 = 0.3;
const entries = [
{ geo: box(1.8, 0.5, 4.2, 0, y0 + 0.25, 0), hex: C.char },
{ geo: box(1.72, 0.1, 1.2, 0, y0 + 0.56, -1.45, 0.12, 0, 0.05), hex: C.char, k: 1.1 },
{ geo: box(1.72, 0.1, 0.85, 0, y0 + 0.54, 1.64, -0.08), hex: C.char, k: 1.1 },
{ geo: box(1.5, 0.42, 1.8, 0, y0 + 0.76, 0.12), hex: C.glass },
{ geo: box(1.6, 0.08, 1.7, 0.05, y0 + 0.88, 0.15, 0.05, 0, -0.05), hex: C.char },
{ geo: box(1.88, 0.16, 0.14, 0, y0 + 0.1, -2.12), hex: C.rust },
{ geo: box(1.88, 0.16, 0.14, 0, y0 + 0.1, 2.12), hex: C.rust },
{ geo: box(0.012, 0.3, 1.4, 0.905, y0 + 0.28, 0.5), hex: C.rust },
{ geo: box(0.9, 0.012, 0.7, -0.25, y0 + 0.62, 1.6), hex: C.rust },

{ geo: box(0.02, 0.07, 0.6, 0.91, y0 + 0.06, -0.4), rgb: em },
{ geo: box(0.02, 0.07, 0.5, -0.91, y0 + 0.06, 0.7), rgb: em },
{ geo: box(0.02, 0.12, 0.4, 0.91, y0 + 0.12, 1.36), rgb: em },
{ geo: box(0.02, 0.12, 0.4, -0.91, y0 + 0.12, -1.36), rgb: em },
{ geo: box(1.0, 0.03, 0.6, 0, y0 + 0.61, -1.5), rgb: em },
{ geo: box(0.6, 0.03, 0.5, 0.1, y0 + 0.56, 0.3), rgb: em },
];
for (let sx = -1; sx <= 1; sx += 2) {
for (let sz = -1; sz <= 1; sz += 2) entries.push({ geo: cyl(0.26, 0.26, 0.18, 8, sx * 0.82, 0.26, sz * 1.36, 0, 0, Math.PI / 2), hex: C.rust, k: 0.7 });
entries.push({ geo: box(0.08, 0.44, 0.08, sx * 0.74, y0 + 0.74, -0.8), hex: C.char });
entries.push({ geo: box(0.08, 0.44, 0.08, sx * 0.74, y0 + 0.72, 1.0), hex: C.char });
}
return mergeKind(entries, 'burningWreck');
}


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
main.computeVertexNormals();
const ridge = new SphereGeometry(1, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2).toNonIndexed();
ridge.scale(2.6, 0.42, 0.75);
ridge.translate(0.5, 0.56, -0.4);
ridge.computeVertexNormals();
return mergeKind([{ geo: main, fn }, { geo: ridge, fn }], 'dune');
}


function buildRock() {
const C = DP.rock.colors;
const rng = new Rng(hashString('models.rock'));
const pieces = [[0.55, -0.3, 0.2], [0.45, 0.38, -0.15], [0.36, 0.0, -0.55], [0.15, 0.62, 0.48], [0.13, -0.7, -0.3]];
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
return mergeKind(entries, 'rock');
}


function buildSnowbank() {
const C = DP.snowbank.colors;
const snow = lin3(C.snow), shade = lin3(C.shade), dirt = lin3(C.dirt);
const fn = (x, y, z, nx, ny) => {
let c = mix3(shade, snow, clamp((ny - 0.35) / 0.4, 0, 1));
return y < 0.12 ? mix3(c, dirt, 1 - y / 0.12) : c;
};
const humps = [[-1.25, 1.1, 0.9, 0.78], [0.15, 1.35, 0.8, 0.8], [1.4, 0.95, 0.62, 0.66]];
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


function buildFrozenCar() {
const K = DP.frozenCar, C = K.colors, P = PALETTE.props;
const W = [NEAR_WHITE, NEAR_WHITE, NEAR_WHITE];
const wr = 0.33, y0 = wr - 0.02;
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

{ geo: box(1.5, 0.13, 1.66, 0, y0 + 1.1, 0.14, 0.02, 0, -0.03), hex: C.snow },
{ geo: box(1.6, 0.1, 1.1, 0, y0 + 0.66, -1.4, 0.07, 0, 0.03), hex: C.snow },
{ geo: box(1.6, 0.09, 0.75, 0, y0 + 0.645, 1.64, -0.05), hex: C.snow },
{ geo: box(1.8, 0.06, 0.14, 0, y0 + 0.26, -2.12), hex: C.snow },
{ geo: box(1.8, 0.06, 0.14, 0, y0 + 0.26, 2.12), hex: C.snow },
];
const icicles = [[0.8, -0.55, 0.2], [0.8, 0.35, 0.16], [-0.8, -0.2, 0.22], [-0.8, 0.7, 0.14], [0.3, 1.04, 0.18]];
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
geo.snowbank = buildSnowbank();
geo.frozenCar = buildFrozenCar();
geo.pine = buildPine();
}






function troopKey(id) {
if (typeof id !== 'string') return '';
return id.startsWith('troop.') ? id.slice(6) : id;
}




const TROOP_GAIT = Object.freeze({ sniper: { speed: 0, phase: 0 }, medic: { speed: 1, phase: 0.37 }, flamer: { speed: 1, phase: 0.71 } });

const _tip = { x: 0, y: 0, z: 0 };

export class ModelLibrary {
constructor(ctx) {
this.ctx = ctx;

this.geo = {};

this.stats = {};
this._uTime = null;
this._rifleGlow = { value: new Vector3(0, 0, 0) };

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
this._uniforms = new Map();
this._materials = new Map();
this._depthMaterials = new Map();
this._ownedMaterials = [];
this._ownedGeometries = [];
this._rigFactory = null;
this._eyeGlow = NaN;
this._initialised = false;
}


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
const g = mergeParts(characterParts(id), id);
this._assertCharacterAttributes(g, id, maxAttributes);
geo[id] = g;
}
buildStaticGeometries(geo);
buildDistrictGeometries(geo);
for (const k in geo) this.stats[k] = geo[k].userData.tris | 0;
this._initialised = true;



const env = render ? render.env : null;
if (env && typeof env.warmDistricts === 'function') {
try { env.warmDistricts(); } catch (err) { warnOnce('models.warmDistricts', 'env.warmDistricts failed: ' + (err && err.message)); }
}
return this;
}



setEyeGlow(v) {
if (!Number.isFinite(v)) return;
this._eyeGlow = v;
for (const id in ZOMBIE_CLASSES) {
const u = this._uniforms.get(id);
if (u) u.uEyeEmissive.value = v;
}
}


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


limbParamsFor(classId) {
if (SOLDIER_CLASSES[classId]) return SQUAD.limb;
if (ZOMBIE_CLASSES[classId]) return ZOMBIES[classId].limb;
if (classId === 'survivor') return ESCORT.look.survivor.limb;
throw new Error('models: no limb params for "' + classId + '"');
}


_tagPart(geo, partId, pivot, hex, emissive = false) {
return tagPart(geo, partId, pivot, hex, emissive);
}


_uniformsFor(classId) {
let u = this._uniforms.get(classId);
if (u) return u;
const limb = this.limbParamsFor(classId);
const g = this.geo[classId];
if (!g) throw new Error('models: character geometry "' + classId + '" missing (ModelLibrary.init first)');
u = {
uTime: this._uTime,
uFreq: { value: limb.uFreq }, uLegAmp: { value: limb.uLegAmp }, uArmAmp: { value: limb.uArmAmp },
uArmRest: { value: limb.uArmRest }, uBobAmp: { value: limb.uBobAmp }, uRecoil: { value: limb.uRecoil || 0 },
uRecoilTime: { value: RECOIL_SECONDS },
uSinkDepth: { value: g.boundingBox.max.y + SINK_MARGIN },
uToppleFrac: { value: SOLDIER_CLASSES[classId] ? SOLDIER_TOPPLE_FRAC : ZOMBIE_TOPPLE_FRAC },
uHitFlashInv: { value: 1 / ZOMBIES.common.hitFlash },
uHitFlashEmissive: { value: HIT_FLASH_EMISSIVE },
uDeathDark: { value: DEATH_DARK }, uDeathDarkMix: { value: DEATH_DARK_MIX },
uEyeEmissive: { value: (ZOMBIE_CLASSES[classId] && Number.isFinite(this._eyeGlow)) ? this._eyeGlow : PALETTE.zombie.eyesEmissive },
uRifleGlow: this._rifleGlow,
};
for (const k in this._look) u[k] = this._look[k];
this._uniforms.set(classId, u);
return u;
}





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





setRifleGlow(hex, intensity) {
if (!intensity) { this._rifleGlow.value.set(0, 0, 0); return; }
_color.setHex(hex);
this._rifleGlow.value.set(_color.r * intensity, _color.g * intensity, _color.b * intensity);
}






setGearGlow(magnet01, armor01) {
this._look.uMagnet.value = magnet01 > 0 ? (magnet01 < 1 ? magnet01 : 1) : 0;
this._look.uArmor.value = armor01 > 0 ? (armor01 < 1 ? armor01 : 1) : 0;
}


_standard(hex, opts) {
const ml = this.ctx && this.ctx.render ? this.ctx.render.materials : null;
if (ml && typeof ml.standard === 'function') {
try { const m = ml.standard(hex, opts); if (m) return m; } catch (_) { }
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


_hdrBasic(hex, intensity) {
_color.setHex(hex);
const r = _color.r * intensity, g = _color.g * intensity, b = _color.b * intensity;
const ml = this.ctx && this.ctx.render ? this.ctx.render.materials : null;
if (ml && typeof ml.hdrBasic === 'function') {
try { const m = ml.hdrBasic(r, g, b); if (m) return m; } catch (_) { }
}
const m = new MeshBasicMaterial({ toneMapped: false });
m.color.setRGB(r, g, b, LinearSRGBColorSpace);
this._ownedMaterials.push(m);
return m;
}


_glow(hex, intensity) {
const m = new MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: intensity > 0 ? intensity : PALETTE.props.windowLitEmissive, roughness: PALETTE.material.glass.roughness, metalness: 0 });
this._ownedMaterials.push(m);
return m;
}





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


_troopBody(classId) {
const gait = TROOP_GAIT[classId];
const body = new Mesh(this._singleCharacterGeometry(classId, gait.speed, gait.phase), this.makeCharacterMaterial(classId));
body.name = 'body';
body.customDepthMaterial = this.makeCharacterDepthMaterial(classId);
return body;
}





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


_marker(name, x, y, z) {
const m = new Mesh(this.geo.marker, this._standard(PALETTE.soldier.rifle, PALETTE.material.metal));
m.name = name;
m.position.set(x, y, z);
m.visible = false;
return m;
}









buildTroopMesh(id) {
const key = troopKey(id);
const g = new Group();
g.name = 'troop.' + key;
switch (key) {
case 'sniper': {
const lift = TROOPS.sniper.crateH + DIMS.troopExtras.palletH;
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
cross.name = 'cross';
g.add(body, cross, this._ring(PALETTE.ui.success, 1));
break;
}
case 'flamer': {
const body = this._troopBody('flamer');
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
led.position.set(0, dd.bodyH * 0.62 + dd.bodyH * 0.35 + 0.025, 0.04);
g.add(body, discs, led, this._marker('barrel', 0, -dd.bodyH / 2 - 0.04, -dd.bodyD / 2 - dd.gunL + 0.08));
break;
}
case 'apc': {
const a = DIMS.apc;
const hull = new Mesh(this.geo.apc, this._standard(0xffffff, { vertexColors: true, roughness: PALETTE.material.car.roughness, metalness: PALETTE.material.car.metalness }));
hull.name = 'hull';
const wheels = new Mesh(this.geo.apcWheels, this._standard(0xffffff, { vertexColors: true, roughness: PALETTE.material.rubber.roughness, metalness: PALETTE.material.rubber.metalness }));
wheels.name = 'wheels';
wheels.userData.merged = true;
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









buildBossRig(archetype) {
if (!this._rigFactory) this._rigFactory = new BossRigFactory(this);
return this._rigFactory.build(archetype);
}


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
this._rigFactory = null;
this._initialised = false;
}
}










function keepUpdateRanges() {}


function commitRange(attr, range, count) {
const ranges = attr.updateRanges;
if (ranges.length !== 1 || ranges[0] !== range) { ranges.length = 0; ranges.push(range); }
range.start = 0;
range.count = count;
attr.needsUpdate = true;
}

export class CharacterInstances {









constructor(ctx, classId, capacity, opts) {
this.ctx = ctx;
this.classId = classId;
this.capacity = capacity | 0;
this.count = 0;

this.onMove = null;
const models = ctx ? ctx.models : null;
const key = (opts && opts.geo) || classId;
if (!models || !models.geo || !models.geo[key]) {
throw new Error('models: CharacterInstances needs ctx.models.geo.' + key + ' (ModelLibrary.init first)');
}
const base = models.geo[key];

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

this._rangeMatrix = { start: 0, count: 0 };
this._rangeAnim = { start: 0, count: 0 };
this._rangeState = { start: 0, count: 0 };
mesh.instanceMatrix.clearUpdateRanges = keepUpdateRanges;
anim.clearUpdateRanges = keepUpdateRanges;
state.clearUpdateRanges = keepUpdateRanges;
}


alloc() {
if (this.count >= this.capacity) return -1;
const i = this.count++;
const a = this._anim, s = this._state, o = i * 4;
a[o] = 0; a[o + 1] = 1; a[o + 2] = IANIM_NEVER; a[o + 3] = IANIM_NEVER;
s[o] = 0; s[o + 1] = 1; s[o + 2] = 1; s[o + 3] = 1;

const m = this._matrix, mo = i * 16;
for (let k = 0; k < 15; k++) m[mo + k] = 0;
m[mo + 15] = 1;
this.mesh.count = this.count;
return i;
}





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


moveTo(i, to) {
const j = to.alloc();
if (j < 0) return -1;
const m = this._matrix, a = this._anim, s = this._state, tm = to._matrix, ta = to._anim, ts = to._state;
for (let k = 0; k < 16; k++) tm[j * 16 + k] = m[i * 16 + k];
for (let k = 0; k < 4; k++) { ta[j * 4 + k] = a[i * 4 + k]; ts[j * 4 + k] = s[i * 4 + k]; }
this.free(i);
return j;
}


clear() {
this.count = 0;
this.mesh.count = 0;
}






writeMatrix(i, x, y, z, yaw, pitchTopple, scale, roll = 0) {
const m = this._matrix, o = i * 16;
const cy = Math.cos(yaw), sy = Math.sin(yaw);
const cp = Math.cos(pitchTopple), sp = Math.sin(pitchTopple);
const cr = Math.cos(roll), sr = Math.sin(roll);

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


setHit(i, nowSec) { this._anim[i * 4 + 2] = nowSec; }

setFire(i, nowSec) { this._anim[i * 4 + 3] = nowSec; }

setDeath(i, t01) { this._state[i * 4] = t01; }

setSpeed(i, v) { this._anim[i * 4 + 1] = v; }

setTint(i, r, g, b) { const o = i * 4; this._state[o + 1] = r; this._state[o + 2] = g; this._state[o + 3] = b; }

setPhase(i, p) { this._anim[i * 4] = p; }






commit() {
const n = this.count;
if (n === 0) return;
commitRange(this.mesh.instanceMatrix, this._rangeMatrix, n * 16);
commitRange(this.attrs.iAnim, this._rangeAnim, n * 4);
commitRange(this.attrs.iState, this._rangeState, n * 4);
}


dispose() {
if (this.mesh.parent) this.mesh.parent.remove(this.mesh);
this.geometry.dispose();
this.mesh.dispose();
this.onMove = null;
}
}






























const RIG_ARCH_FALLBACK = 'hulk';


function resolveArchetype(name) {
const arch = BOSSES.archetypes[name];
if (!arch) throw new Error('models: unknown boss archetype "' + name + '"');
if (!arch.base) return arch;
const base = resolveArchetype(arch.base);
const merged = {};
for (const k in base) merged[k] = base[k];
for (const k in arch) merged[k] = arch[k];
return merged;
}


function colossusParts() {
const d = DIMS.colossus;
const c = PALETTE.boss;
const parts = [];
const legTop = d.legLen;
for (let s = -1; s <= 1; s += 2) {
const part = s < 0 ? PART.LEG_L : PART.LEG_R;
const px = s * d.hipHalf;
const piv = [px, legTop, 0];
parts.push(P(box(d.legW, d.legLen - 0.3, d.legW, px, 0.3 + (d.legLen - 0.3) / 2, 0), part, piv, c.skin));
parts.push(P(box(d.legW + 0.3, 0.3, d.legW + 0.5, px, 0.15, -0.1), part, piv, c.plates));
parts.push(P(box(d.legW + 0.1, 0.5, d.legW + 0.1, px, legTop - 0.8, 0), part, piv, c.plates));
}
const torsoPiv = [0, legTop, 0];
const torsoY = legTop + d.torsoH / 2;
parts.push(P(box(d.torsoW, 0.7, d.torsoD, 0, legTop + d.torsoH - 0.35, 0), PART.TORSO, torsoPiv, c.skin));
parts.push(P(box((d.torsoW - d.cavityW) / 2, d.cavityH, d.torsoD, -(d.torsoW + d.cavityW) / 4, torsoY, 0), PART.TORSO, torsoPiv, c.skin));
parts.push(P(box((d.torsoW - d.cavityW) / 2, d.cavityH, d.torsoD, (d.torsoW + d.cavityW) / 4, torsoY, 0), PART.TORSO, torsoPiv, c.skin));
parts.push(P(box(d.torsoW, d.cavityH, d.torsoD * 0.35, 0, torsoY, d.torsoD * 0.33), PART.TORSO, torsoPiv, c.plates));
parts.push(P(box(d.torsoW * 0.9, 0.6, d.torsoD + 0.2, 0, legTop + 0.3, 0), PART.TORSO, torsoPiv, c.plates));
parts.push(P(box(d.torsoW * 1.15, 0.5, d.torsoD * 0.6, 0, legTop + d.torsoH + 0.1, 0.1), PART.TORSO, torsoPiv, c.plates));
const shoulderY = legTop + d.torsoH - 0.2;
for (let s = -1; s <= 1; s += 2) {
const part = s < 0 ? PART.ARM_L : PART.ARM_R;
const px = s * d.shoulderHalf;
const piv = [px, shoulderY, 0];
parts.push(P(box(d.armW + 0.4, 0.6, d.armW + 0.4, px, shoulderY + 0.1, 0), part, piv, c.plates));
parts.push(P(box(d.armW, d.armLen * 0.5, d.armW, px, shoulderY - d.armLen * 0.25, 0), part, piv, c.skin));
parts.push(P(box(d.armW + 0.2, d.armLen * 0.45, d.armW + 0.2, px, shoulderY - d.armLen * 0.72, 0), part, piv, c.skin));
parts.push(P(box(d.armW + 0.3, 0.7, d.armW + 0.3, px, shoulderY - d.armLen - 0.1, 0), part, piv, c.plates));
}
const ny = legTop + d.torsoH + 0.3;
const headPiv = [0, ny, 0];
parts.push(P(box(d.headW, d.headH, d.headW, 0, ny + d.headH / 2, -0.1), PART.HEAD, headPiv, c.skin));
parts.push(P(box(d.headW + 0.2, 0.25, d.headW * 0.6, 0, ny + d.headH - 0.05, -0.2), PART.HEAD, headPiv, c.plates));
for (let s = -1; s <= 1; s += 2) {
parts.push(P(box(0.22, 0.12, 0.06, s * 0.24, ny + d.headH * 0.55, -0.1 - d.headW / 2), PART.HEAD, headPiv, c.eyes, true));
}
parts.push(P(box(d.headW * 0.8, 0.22, d.headW * 0.7, 0, ny + 0.05, -0.18), PART.JAW, [0, ny + 0.15, -0.1 + d.headW * 0.3], c.skin));
return parts;
}


function rawZombieParts(base) {
switch (base) {
case 'walker': return bipedZombieParts(DIMS.walker, PALETTE.zombie.walker);
case 'runner': return bipedZombieParts(DIMS.runner, PALETTE.zombie.runner);
case 'crawler': return crawlerParts();
case 'brute': return bruteParts();
case 'spitter': return spitterParts();
default: throw new Error('models: unknown boss base model "' + base + '"');
}
}






const BOSS_ART = Object.freeze({
hulk: {
head: { w: 0.5, h: 0.42, d: 0.46, z: -0.14, sink: 0.08 },

door: { w: 0.95, h: 1.0, t: 0.065, x: -0.25, z: -0.26, yaw: 0.45, lean: 0.12 },
},
queen: { legK: 0.7, legThick: 1.5, hipOut: 0.06, torsoX: 1.6, torsoZ: 1.6, armOut: 0.05, armThick: 1.4, headK: 1.25, headFwd: 0.1 },
juggernaut: { legK: 0.75, legThick: 1.5, hipOut: 0.04, torsoX: 1.4, torsoZ: 1.25, armOut: 0.07, armThick: 1.5, headK: 1.05, headFwd: 0.02 },
core: { recess: 0.2, rimR: 1.08, rimTube: 0.3 },
});

const _mA = new Matrix4();
const _mB = new Matrix4();


function scaleMove(sx, sy, sz, cx, cy, cz, tx, ty, tz) {
_mA.makeTranslation(-cx, -cy, -cz);
_mB.makeScale(sx, sy, sz);
_mA.premultiply(_mB);
_mB.makeTranslation(cx + tx, cy + ty, cz + tz);
_mA.premultiply(_mB);
return _mA;
}


function xformPart(p, m) {
p.geo.applyMatrix4(m);
_va.set(p.pivot[0], p.pivot[1], p.pivot[2]).applyMatrix4(m);
p.pivot = [_va.x, _va.y, _va.z];
}


function pivotOf(parts, id) {
for (let i = 0; i < parts.length; i++) if (parts[i].part === id) return parts[i].pivot;
return null;
}






function reshapeBiped(parts, k, legLen, shoulderHalf) {
const drop = legLen * (1 - k.legK);
const neck = pivotOf(parts, PART.HEAD);
const nx = neck ? neck[0] : 0, ny = neck ? neck[1] : legLen, nz = neck ? neck[2] : 0;
for (let i = 0; i < parts.length; i++) {
const p = parts[i];
const side = p.pivot[0] < 0 ? -1 : 1;
switch (p.part) {
case PART.LEG_L: case PART.LEG_R:
xformPart(p, scaleMove(k.legThick, k.legK, k.legThick, p.pivot[0], 0, 0, side * k.hipOut, 0, 0));
break;
case PART.TORSO:
xformPart(p, scaleMove(k.torsoX, 1, k.torsoZ, 0, legLen, 0, 0, -drop, 0));
break;
case PART.ARM_L: case PART.ARM_R:
xformPart(p, scaleMove(k.armThick, 1, k.armThick, p.pivot[0], 0, p.pivot[2], side * (shoulderHalf * (k.torsoX - 1) + k.armOut), -drop, 0));
break;
case PART.HEAD: case PART.JAW:
xformPart(p, scaleMove(k.headK, k.headK, k.headK, nx, ny, nz, 0, -drop, -k.headFwd));
break;
default: break;
}
}
return parts;
}






function carDoorParts(parts, part, pivot, cx, cy, cz, yaw, pitch) {
const a = BOSS_ART.hulk.door;
const W = a.w, Hd = a.h, T = a.t;
const pr = PALETTE.props;
const paint = pr.car[3];
const fz = -T / 2;
const pieces = [
[box(W, Hd * 0.56, T, 0, -Hd * 0.22, 0), paint],
[box(W * 0.72, Hd * 0.34, T * 0.5, -W * 0.06, Hd * 0.25, 0), pr.glass],
[box(W * 0.84, 0.07, T, -W * 0.05, Hd * 0.45, 0), paint],
[box(0.09, Hd * 0.42, T, W / 2 - 0.045, Hd * 0.24, 0), paint],
[box(0.09, Hd * 0.5, T, -W / 2 + 0.13, Hd * 0.24, 0, 0, 0, 0.32), paint],
[box(W * 1.01, 0.045, T * 1.4, 0, Hd * 0.07, 0), PALETTE.soldier.rifle],
[box(W * 0.9, 0.025, 0.012, 0, -Hd * 0.12, fz - 0.006), pr.rust],
[box(0.17, 0.05, 0.05, W * 0.3, -Hd * 0.02, fz - 0.025), PALETTE.soldier.rifle],
[box(0.3, 0.22, 0.012, -W * 0.2, -Hd * 0.34, fz - 0.006), pr.rust],
[box(0.18, 0.13, 0.012, W * 0.28, -Hd * 0.4, fz - 0.006), pr.rust],
[box(0.14, 0.09, 0.012, -W * 0.36, -Hd * 0.06, fz - 0.006), pr.rust],
[box(0.035, 0.035, 0.012, W * 0.05, -Hd * 0.27, fz - 0.007), pr.glass],
[box(0.035, 0.035, 0.012, W * 0.14, -Hd * 0.2, fz - 0.007), pr.glass],
[box(0.035, 0.035, 0.012, -W * 0.04, -Hd * 0.35, fz - 0.007), pr.glass],
[box(0.12, 0.08, 0.06, -W / 2 + 0.06, Hd * 0.12, fz - 0.03), pr.tyre],
[box(0.22, 0.55, 0.12, 0.05, -Hd * 0.05, T / 2 + 0.06), pr.rust],
];
for (let i = 0; i < pieces.length; i++) {
const g = pieces[i][0];
if (yaw !== 0) g.rotateY(yaw);
if (pitch !== 0) g.rotateX(pitch);
g.translate(cx, cy, cz);
parts.push(P(g, part, pivot, pieces[i][1]));
}
}


function hulkParts(parts) {
const d = DIMS.brute;
const c = PALETTE.boss;
const teeth = PALETTE.road.edge;
const legTop = d.legLen;
const shoulderY = legTop + d.torsoH - 0.1;

for (let i = parts.length - 1; i >= 0; i--) if (parts[i].part === PART.HEAD || parts[i].part === PART.JAW) parts.splice(i, 1);
const h = BOSS_ART.hulk.head;
const ny = legTop + d.torsoH + 0.1;
const hb = ny - h.sink;
const headPiv = [0, ny, 0];
const hz = h.z, front = hz - h.d / 2;
parts.push(P(box(h.w, h.h, h.d, 0, hb + h.h / 2, hz), PART.HEAD, headPiv, c.skin));
parts.push(P(box(h.w + 0.1, 0.13, 0.12, 0, hb + h.h * 0.74, front - 0.02), PART.HEAD, headPiv, c.skin));
parts.push(P(box(h.w * 0.5, 0.07, 0.1, 0, hb + h.h * 0.93, front + 0.06), PART.HEAD, headPiv, c.muscle !== undefined ? c.muscle : c.skin));
for (let s = -1; s <= 1; s += 2) {
parts.push(P(box(0.11, 0.05, 0.03, s * 0.12, hb + h.h * 0.52, front - 0.01), PART.HEAD, headPiv, c.eyes, true));
parts.push(P(box(0.06, 0.12, 0.08, s * (h.w / 2 + 0.02), hb + h.h * 0.55, hz + 0.02), PART.HEAD, headPiv, c.skin));
}
parts.push(P(box(0.36, 0.1, 0.05, 0, hb + 0.05, front + 0.04), PART.HEAD, headPiv, PALETTE.blood));
for (let k = -2; k <= 2; k++) parts.push(P(box(0.045, 0.06, 0.03, k * 0.065, hb + 0.07, front + 0.02), PART.HEAD, headPiv, teeth));

const jawPiv = [0, hb + 0.1, hz + 0.12];
const jz = hz - 0.05, jd = h.d * 0.87, jFront = jz - jd / 2;
parts.push(P(box(h.w * 0.84, 0.16, jd, 0, hb + 0.02, jz), PART.JAW, jawPiv, c.skin));
parts.push(P(box(h.w * 0.6, 0.06, jd * 0.8, 0, hb - 0.08, jz + 0.03), PART.JAW, jawPiv, c.skin));
for (let k = -1; k <= 1; k++) parts.push(P(box(0.045, 0.06, 0.03, k * 0.07, hb + 0.13, jFront + 0.02), PART.JAW, jawPiv, teeth));
for (let s = -1; s <= 1; s += 2) parts.push(P(box(0.065, 0.14, 0.055, s * 0.16, hb + 0.15, jFront + 0.025), PART.JAW, jawPiv, teeth));

for (let s = -1; s <= 1; s += 2) {
const part = s < 0 ? PART.ARM_L : PART.ARM_R;
const px = s * d.shoulderHalf;
const piv = [px, shoulderY, 0];
parts.push(P(box(0.52, 0.18, 0.5, px + s * 0.04, shoulderY + 0.25, 0), part, piv, c.plates));
parts.push(P(box(0.4, 0.1, 0.38, px + s * 0.1, shoulderY + 0.12, 0), part, piv, c.plates));
parts.push(P(cyl(0.004, 0.07, 0.2, 4, px + s * 0.02, shoulderY + 0.44, -0.1), part, piv, c.plates));
parts.push(P(cyl(0.004, 0.07, 0.2, 4, px + s * 0.14, shoulderY + 0.42, 0.1), part, piv, c.plates));
parts.push(P(box(d.armW + 0.14, 0.1, d.armD + 0.14, px, shoulderY - d.armLen * 0.52, 0), part, piv, c.plates));
const fy = shoulderY - d.armLen - 0.05;
parts.push(P(box(d.fist + 0.05, 0.1, 0.12, px, fy - d.fist / 2 + 0.04, -d.fist / 2 + 0.03), part, piv, c.plates));
for (let k = -1; k <= 1; k++) parts.push(P(box(0.05, 0.06, 0.05, px + k * 0.11, fy - d.fist / 2 - 0.02, -d.fist / 2 + 0.03), part, piv, PALETTE.props.rust));
}

const torsoPiv = [0, legTop, 0];
parts.push(P(box(d.torsoW + 0.06, 0.14, d.torsoD + 0.08, 0, legTop + 0.3, 0), PART.TORSO, torsoPiv, c.plates));
parts.push(P(box(0.24, 0.18, 0.05, 0, legTop + 0.3, -(d.torsoD + 0.08) / 2 - 0.02), PART.TORSO, torsoPiv, PALETTE.props.rust));

const a = BOSS_ART.hulk.door;
const px = -d.shoulderHalf;

carDoorParts(parts, PART.ARM_L, [px, shoulderY, 0], px + a.x, shoulderY - d.armLen * 0.68, a.z, a.yaw, -ZOMBIES.brute.limb.uArmRest + a.lean);
}


function queenParts(parts) {
const d = DIMS.spitter;
const k = BOSS_ART.queen;
const c = PALETTE.boss;
const sacs = PALETTE.zombie.spitter.sacs;
const legTop = d.legLen * k.legK;
const torsoPiv = pivotOf(parts, PART.TORSO) || [0, legTop, 0];

parts.push(P(new SphereGeometry(0.42, 10, 8).scale(1, 0.85, 1.15).translate(0, legTop + 0.42, 0.42), PART.TORSO, torsoPiv, c.skin));
parts.push(P(new SphereGeometry(0.3, 8, 6).scale(1.1, 0.8, 1).translate(0, legTop + 0.25, 0.78), PART.TORSO, torsoPiv, c.skin));

const sacList = [
[-0.2, 1.38, 0.2, 0.12], [0, 1.47, 0.24, 0.15], [0.2, 1.38, 0.2, 0.12],
[-0.5, 0.8, -0.28, 0.11], [0.5, 0.8, -0.28, 0.11],
[-0.36, 0.98, 0.5, 0.14], [0.36, 0.98, 0.5, 0.14], [0, 0.74, 0.88, 0.16], [-0.3, 0.6, 0.7, 0.12], [0.3, 0.6, 0.7, 0.12],
];
const yOff = legTop - 0.49;
for (let i = 0; i < sacList.length; i++) {
const s = sacList[i];
parts.push(P(sphere(s[3], 8, 6, s[0], s[1] + yOff, s[2]), PART.TORSO, torsoPiv, sacs, true));
}

for (let s = -1; s <= 1; s += 2) {
const a = [s * 0.5, legTop + 0.48, -0.12], e = [s * 0.86, legTop + 0.3, -0.42], h = [s * 0.82, legTop + 0.42, -0.82];
parts.push(P(seg(a, e, 0.12, 0.12, 0.08), PART.TORSO, torsoPiv, c.skin));
parts.push(P(seg(e, h, 0.1, 0.1, 0.06), PART.TORSO, torsoPiv, c.skin));
parts.push(P(box(0.14, 0.12, 0.12, h[0], h[1], h[2]), PART.TORSO, torsoPiv, c.skin));
for (let f = -1; f <= 1; f++) {
parts.push(P(box(0.03, 0.03, 0.16, h[0] + f * 0.045, h[1] + 0.02 - Math.abs(f) * 0.02, h[2] - 0.12), PART.TORSO, torsoPiv, PALETTE.road.edge));
}
parts.push(P(sphere(0.06, 6, 4, e[0], e[1] + 0.06, e[2]), PART.TORSO, torsoPiv, sacs, true));
}

const headPiv = pivotOf(parts, PART.HEAD);
if (headPiv) {
for (let i = 0; i < 3; i++) {
parts.push(P(cyl(0.004, 0.05, 0.16, 4, (i - 1) * 0.08, headPiv[1] + 0.33 + (i === 1 ? 0.04 : 0), headPiv[2] + 0.04), PART.HEAD, headPiv, c.plates));
}
}
}


function juggernautParts(parts) {
const d = DIMS.walker;
const c = PALETTE.boss;
const h = d.hunch, ch = Math.cos(h), sh = Math.sin(h);
const legTop = d.legLen;
const torsoPiv = [0, legTop, 0];
const belt = box(d.torsoW + 0.08, 0.09, d.torsoD + 0.08, 0, legTop + 0.06, 0);
rotAbout(belt, 0, legTop, 0, h);
parts.push(P(belt, PART.TORSO, torsoPiv, c.plates));
for (let s = -1; s <= 1; s += 2) {
const part = s < 0 ? PART.LEG_L : PART.LEG_R;
const px = s * d.hipHalf;
const piv = [px, legTop, 0];
parts.push(P(box(d.legW + 0.06, 0.13, 0.08, px, d.legLen * 0.45, -d.legD / 2 - 0.03), part, piv, c.plates));
parts.push(P(box(d.legW + 0.08, 0.11, d.legD + 0.16, px, 0.055, -0.05), part, piv, c.plates));
}
const dyS = d.torsoH - 0.05;
const shoulderY = legTop + dyS * ch, shoulderZ = dyS * sh;
for (let s = -1; s <= 1; s += 2) {
const part = s < 0 ? PART.ARM_L : PART.ARM_R;
const px = s * d.shoulderHalf;
parts.push(P(box(d.armW + 0.07, 0.17, d.armD + 0.07, px, shoulderY - d.armLen + 0.08, shoulderZ), part, [px, shoulderY, shoulderZ], c.plates));
}
const ny = legTop + d.torsoH * ch, nz = d.torsoH * sh;
const headY = ny + d.headH / 2 + 0.02, headZ = nz - 0.04;
parts.push(P(box(d.headW + 0.04, d.headH * 0.28, 0.05, 0, headY - d.headH * 0.24, headZ - d.headD / 2 - 0.02), PART.HEAD, [0, ny, nz], c.plates));
}








function bossBodyParts(base) {
const c = PALETTE.boss;
const zc = PALETTE.zombie[base];
const parts = rawZombieParts(base);
const muscle = c.muscle !== undefined ? c.muscle : c.skin;
for (let i = 0; i < parts.length; i++) {
const p = parts[i];
if (p.emis) { if (base !== 'spitter') p.hex = c.eyes; }
else if (p.hex === zc.skin) p.hex = c.skin;
else if (p.hex === zc.cloth) p.hex = c.plates;
else if (zc.muscle !== undefined && p.hex === zc.muscle) p.hex = muscle;
}
if (base === 'brute') {
hulkParts(parts);
} else if (base === 'spitter') {
reshapeBiped(parts, BOSS_ART.queen, DIMS.spitter.legLen, DIMS.spitter.shoulderHalf);
queenParts(parts);
} else if (base === 'walker') {

const d = DIMS.walker;
const h = d.hunch, ch = Math.cos(h), sh = Math.sin(h);
const dyS = d.torsoH - 0.05;
const shoulderY = d.legLen + dyS * ch, shoulderZ = dyS * sh;
for (let s = -1; s <= 1; s += 2) {
const part = s < 0 ? PART.ARM_L : PART.ARM_R;
const px = s * d.shoulderHalf;
parts.push(P(box(d.armW + 0.08, 0.1, d.armD + 0.08, px + s * 0.02, shoulderY - 0.08, shoulderZ), part, [px, shoulderY, shoulderZ], c.plates));
}
const ny = d.legLen + d.torsoH * ch, nz = d.torsoH * sh;
parts.push(P(box(d.headW + 0.05, d.headH * 0.42, d.headD + 0.05, 0, ny + d.headH, nz - 0.04), PART.HEAD, [0, ny, nz], c.plates));
const plate = box(d.torsoW + 0.04, d.torsoH * 0.5, 0.05, 0, d.legLen + d.torsoH * 0.55, -d.torsoD / 2 - 0.03);
rotAbout(plate, 0, d.legLen, 0, h);
parts.push(P(plate, PART.TORSO, [0, d.legLen, 0], c.plates));
juggernautParts(parts);
reshapeBiped(parts, BOSS_ART.juggernaut, d.legLen, d.shoulderHalf);
}
return parts;
}


function frontZAtParts(parts, id, Y, fallback) {
let best = -Infinity;
for (let i = 0; i < parts.length; i++) {
const p = parts[i];
if (p.part !== id || p.emis) continue;
const z = frontZAt(p.geo, Y, -Infinity);
if (z > best) best = z;
}
return best === -Infinity ? fallback : best;
}


function plateGeometry(w, h, d, kind) {
const geos = [new BoxGeometry(w, h, d)];
if (kind === 'pauldron') {
geos.push(new BoxGeometry(w * 0.86, h * 0.6, d * 0.24).translate(0, h * 0.75, 0));
geos.push(new BoxGeometry(w * 0.96, h * 0.4, d * 0.9).translate(0, -h * 0.55, 0.02));
} else {
geos.push(new BoxGeometry(w * 0.78, h * 0.72, d * 0.6).translate(0, 0, d * 0.7));
const r = Math.min(w, h) * 0.07;
for (let sx = -1; sx <= 1; sx += 2) {
for (let sy = -1; sy <= 1; sy += 2) geos.push(new BoxGeometry(r, r, d * 0.5).translate(sx * w * 0.43, sy * h * 0.4, d * 0.55));
}
}
return mergeAll(geos, 'rig.plate.' + kind);
}







function plateLayout(baseModel, parts, coreR, H) {
const R = DIMS.rig;
const out = [];
if (baseModel === 'walker') {
for (let s = -1; s <= 1; s += 2) {
const piv = pivotOf(parts, s < 0 ? PART.ARM_R : PART.ARM_L);
const sx = piv ? (piv[0] < 0 ? -1 : 1) : s;
const w = 0.19 * H, h = 0.075 * H, d = 0.17 * H;
out.push({ x: (piv ? piv[0] : sx * 0.3 * H) + sx * 0.02 * H, y: (piv ? piv[1] : 0.7 * H) + 0.035 * H, z: piv ? piv[2] : 0, w, h, d,
kind: 'pauldron', rx: 0, ry: 0, rz: -sx * 0.32, dir: [sx, 1.5, 0.6] });
}
for (let s = -1; s <= 1; s += 2) {
const id = s < 0 ? PART.LEG_R : PART.LEG_L;
const piv = pivotOf(parts, id);
const sx = piv ? (piv[0] < 0 ? -1 : 1) : s;
const w = 0.14 * H, h = 0.13 * H, d = 0.03 * H;
const y = (piv ? piv[1] : 0.35 * H) - h * 0.5;
const z = frontZAtParts(parts, id, y, 0.05 * H) + d * 0.6;
out.push({ x: (piv ? piv[0] : sx * 0.1 * H) * 1.12, y, z, w, h, d, kind: 'front', rx: -0.14, ry: sx * 0.12, rz: 0, dir: [sx, 0.6, 1.2] });
}
return out;
}
const pw = R.plateW * H, ph = R.plateH * H, pd = R.plateD * H;
const cy = BOSSES.coreY;
const colossus = baseModel === 'colossus';
const rimOut = colossus ? coreR : coreR * (BOSS_ART.core.rimR + BOSS_ART.core.rimTube);
for (let i = 0; i < BOSSES.plates; i++) {
const upper = i < 2;
const s = (i % 2 === 0) ? -1 : 1;
const x = upper ? s * (colossus ? coreR + pw * 0.55 : rimOut + pw * 0.5 + 0.01 * H) : s * pw * 0.56;
const y = upper ? cy + ph * 0.25 : cy - rimOut - ph * (colossus ? 0.6 : 0.55);
const z = frontZAtParts(parts, PART.TORSO, y, 0) + pd * 0.45;
out.push({ x, y, z, w: pw, h: ph, d: pd, kind: 'front', rx: -0.08, ry: s * 0.18, rz: 0, dir: [s, 1.2, 1.0] });
}
return out;
}





function partMeshes(parts, material, glowMaterial, owned) {
const byPart = new Map();
for (let i = 0; i < parts.length; i++) {
const p = parts[i];
let e = byPart.get(p.part);
if (!e) { e = { pivot: p.pivot, solid: [], glow: [] }; byPart.set(p.part, e); }
(p.emis ? e.glow : e.solid).push(p);
}
const out = new Map();
for (const [part, e] of byPart) {
const pv = e.pivot;
const build = (list, label) => {
const geos = new Array(list.length);
for (let i = 0; i < list.length; i++) {
const p = list[i];
geos[i] = tagPart(p.geo, p.part, p.pivot, p.hex, false);
geos[i].translate(-pv[0], -pv[1], -pv[2]);
}
const g = mergeAll(geos, label);
owned.push(g);
return g;
};
const mesh = new Mesh(e.solid.length ? build(e.solid, 'rig.part' + part) : new BufferGeometry(), material);
if (!e.solid.length) owned.push(mesh.geometry);
mesh.position.set(pv[0], pv[1], pv[2]);
mesh.castShadow = true;
mesh.receiveShadow = false;
mesh.frustumCulled = false;
if (e.glow.length) {
const glow = new Mesh(build(e.glow, 'rig.glow' + part), glowMaterial);
glow.name = part === PART.HEAD ? 'eyes' : 'glow' + part;
glow.castShadow = false;
glow.frustumCulled = false;
mesh.add(glow);
}
out.set(part, mesh);
}
return out;
}


function frontZAt(geo, Y, fallback) {
const pos = geo.attributes.position;
const idx = geo.index;
const triCount = idx ? idx.count / 3 : pos.count / 3;
let best = -Infinity;
for (let t = 0; t < triCount; t++) {
for (let e = 0; e < 3; e++) {
const ia = idx ? idx.getX(t * 3 + e) : t * 3 + e;
const ib = idx ? idx.getX(t * 3 + ((e + 1) % 3)) : t * 3 + ((e + 1) % 3);
const ya = pos.getY(ia), yb = pos.getY(ib);
if ((ya - Y) * (yb - Y) > 0 || ya === yb) continue;
const k = (Y - ya) / (yb - ya);
const z = pos.getZ(ia) + (pos.getZ(ib) - pos.getZ(ia)) * k;
if (z > best) best = z;
}
}
return best === -Infinity ? fallback : best;
}


const RIG_BONES = ['legL', 'legR', 'torso', 'armL', 'armR', 'head', 'jaw'];


const GLOW_EYES = 0, GLOW_SACS = 1, GLOW_CORE = 2, GLOW_GROUPS = 3;
const SAC_TOL = 0.02;


function isSacGeometry(geo) {
const c = geo.getAttribute('color');
if (!c || c.count === 0) return false;
_color.setHex(PALETTE.zombie.spitter.sacs);
for (let i = 0; i < c.count; i++) {
if (Math.abs(c.getX(i) - _color.r) > SAC_TOL || Math.abs(c.getY(i) - _color.g) > SAC_TOL || Math.abs(c.getZ(i) - _color.b) > SAC_TOL) return false;
}
return true;
}








function makeBossGlowMaterial(eyesK, coreHex, coreK) {
const m = new MeshBasicMaterial({ color: 0xffffff, vertexColors: true, toneMapped: false });
m.name = 'boss.glow';
const cols = [new Vector3(eyesK, eyesK, eyesK), new Vector3(eyesK, eyesK, eyesK), new Vector3()];
_color.setHex(coreHex);
cols[GLOW_CORE].set(_color.r * coreK, _color.g * coreK, _color.b * coreK);
const base = new Float32Array(GLOW_GROUPS * 3);
for (let i = 0; i < GLOW_GROUPS; i++) { base[i * 3] = cols[i].x; base[i * 3 + 1] = cols[i].y; base[i * 3 + 2] = cols[i].z; }
const uniforms = { uGlowCol: { value: cols } };
m.userData.glowCols = cols;
m.userData.glowBase = base;
m.userData.uniforms = uniforms;
m.onBeforeCompile = (shader) => {
shader.uniforms.uGlowCol = uniforms.uGlowCol;
shader.vertexShader = replaceChunk(shader.vertexShader, 'common', '#include <common>\nattribute float aGlow;\nvarying float vGlow;');
shader.vertexShader = replaceChunk(shader.vertexShader, 'begin_vertex', '#include <begin_vertex>\n\tvGlow = aGlow;');
shader.fragmentShader = replaceChunk(shader.fragmentShader, 'common', '#include <common>\nuniform vec3 uGlowCol[ 3 ];\nvarying float vGlow;');
shader.fragmentShader = replaceChunk(shader.fragmentShader, 'color_fragment',
'#include <color_fragment>\n\tdiffuseColor.rgb *= vGlow < 0.5 ? uGlowCol[ 0 ] : ( vGlow < 1.5 ? uGlowCol[ 1 ] : uGlowCol[ 2 ] );');
};
m.customProgramCacheKey = () => 'gr:bossglow';
return m;
}


function boneFor(m) {
const bone = new Bone();
bone.name = m.name;
bone.position.copy(m.position); bone.quaternion.copy(m.quaternion); bone.scale.copy(m.scale);
const parent = m.parent;
const at = parent.children.indexOf(m);
parent.children[at] = bone; bone.parent = parent; m.parent = null;
return bone;
}














function skinRig(group, body, rig, mats, owned, cache) {
const material = mats.body, glowMaterial = mats.glow, armourMaterial = mats.armour;
group.updateMatrixWorld(true);
const bones = [];
const solid = [], armour = [], glow = [];
for (let b = 0; b < RIG_BONES.length; b++) {
const name = RIG_BONES[b];
const m = rig[name];
if (!m || !m.isMesh) continue;
const bi = bones.length;
const kids = m.children.slice();
const bone = boneFor(m);
bones.push(bone);
for (let k = 0; k < kids.length; k++) {
const c = kids[k];
if (c.isMesh && c.material === glowMaterial) {

const gid = (c.name === 'eyes' && !isSacGeometry(c.geometry)) ? GLOW_EYES : GLOW_SACS;
glow.push({ geo: c.geometry, mat: c.matrixWorld, bi, gid, hex: -1 });
m.remove(c);
} else {
bone.add(c);
}
}
if (m.geometry && m.geometry.attributes.position && m.geometry.attributes.position.count > 0) solid.push({ geo: m.geometry, mat: m.matrixWorld, bi, gid: -1, hex: -1 });
rig[name] = bone;
}

const plates = PALETTE.boss.plates;
const extra = (m, list, gid, hex) => {
if (!m || !m.isMesh) return m;
const bi = bones.length;
const kids = m.children.slice();
const bone = boneFor(m);
bones.push(bone);
for (let k = 0; k < kids.length; k++) bone.add(kids[k]);
list.push({ geo: m.geometry, mat: m.matrixWorld, bi, gid, hex });
return bone;
};
rig.core = extra(rig.core, glow, GLOW_CORE, 0xffffff);
for (let i = 0; i < rig.plates.length; i++) rig.plates[i] = extra(rig.plates[i], armour, -1, plates);
for (let i = 0; i < rig.chains.length; i++) rig.chains[i] = extra(rig.chains[i], armour, -1, plates);

group.updateMatrixWorld(true);
const skeleton = new Skeleton(bones);
const build = (list, mat, name, withGlow) => {
if (!list.length) return null;
let merged = cache ? cache[name] : null;
if (!merged) {
const geos = new Array(list.length);
for (let i = 0; i < list.length; i++) {
const it = list[i];
const g = it.geo.clone();
g.applyMatrix4(it.mat);
if (g.hasAttribute('aPart')) g.deleteAttribute('aPart');
if (g.hasAttribute('aPivot')) g.deleteAttribute('aPivot');
if (g.hasAttribute('uv')) g.deleteAttribute('uv');
if (g.hasAttribute('uv1')) g.deleteAttribute('uv1');
if (!g.hasAttribute('normal')) g.computeVertexNormals();
const n = g.attributes.position.count;
if (!g.hasAttribute('color')) {
const col = new Float32Array(n * 3);
fillColor(col, it.hex >= 0 ? it.hex : 0xffffff);
g.setAttribute('color', new Float32BufferAttribute(col, 3));
}
const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
for (let v = 0; v < n; v++) { si[v * 4] = it.bi; sw[v * 4] = 1; }
g.setAttribute('skinIndex', new Uint16BufferAttribute(si, 4));
g.setAttribute('skinWeight', new Float32BufferAttribute(sw, 4));
if (withGlow) g.setAttribute('aGlow', new Float32BufferAttribute(new Float32Array(n).fill(it.gid), 1));
geos[i] = g;
}
merged = mergeAll(geos, 'rig.' + name);
owned.push(merged);
if (cache) cache[name] = merged;
}
const sm = new SkinnedMesh(merged, mat);
sm.name = name;
sm.frustumCulled = false;
sm.castShadow = false;
sm.receiveShadow = false;
body.add(sm);
sm.updateMatrixWorld(true);
sm.bind(skeleton, sm.matrixWorld);
return sm;
};




const arm = build(armour, armourMaterial, 'armour', false);
const skin = build(solid, material, 'skin', false);
if (skin) skin.castShadow = true;
const gl = build(glow, glowMaterial, 'glow', true);

const dead = solid.concat(armour, glow);
for (let i = 0; i < dead.length; i++) {
const at = owned.indexOf(dead[i].geo);
if (at >= 0) owned.splice(at, 1);
dead[i].geo.dispose();
}
rig.skin = skin;
rig.armour = arm;
rig.glow = gl;
rig.skeleton = skeleton;
}


function recordRest(rest, node) {
rest[node.name] = { px: node.position.x, py: node.position.y, pz: node.position.z, rx: node.rotation.x, ry: node.rotation.y, rz: node.rotation.z };
}

export class BossRigFactory {

constructor(models) { this.models = models; this._geo = {}; }

build(archetypeName) {
const models = this.models;
const archName = BOSSES.archetypes[archetypeName] ? archetypeName : RIG_ARCH_FALLBACK;
const arch = resolveArchetype(archName);
const baseModel = arch.baseModel || 'colossus';
const isColossus = baseModel === 'colossus';
const c = PALETTE.boss;
const R = DIMS.rig;
const H = BOSSES.rigHeight;



const parts = isColossus ? colossusParts() : bossBodyParts(baseModel);
const scale = H / partsTop(parts);
scaleParts(parts, scale);
flipParts(parts);


const coreR = R.coreR * H;
const plateSpecs = plateLayout(baseModel, parts, coreR, H);
let chestZ = 0;
if (!isColossus) {

chestZ = frontZAtParts(parts, PART.TORSO, BOSSES.coreY, coreR);
const ck = BOSS_ART.core;
const rim = new TorusGeometry(coreR * ck.rimR, coreR * ck.rimTube, 6, 18);
rim.translate(0, BOSSES.coreY, chestZ + coreR * 0.05);
parts.push(P(rim, PART.TORSO, pivotOf(parts, PART.TORSO), c.plates));
}

const material = new MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: PALETTE.material.skin.roughness, metalness: PALETTE.material.skin.metalness });
material.name = 'boss.body';


const glowMaterial = makeBossGlowMaterial(c.eyesEmissive, c.core, c.coreEmissive);
const armourMaterial = new MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: PALETTE.material.metal.roughness, metalness: PALETTE.material.metal.metalness });
armourMaterial.name = 'boss.armour';
models._ownedMaterials.push(material, glowMaterial, armourMaterial);
const owned = models._ownedGeometries;
const meshes = partMeshes(parts, material, glowMaterial, owned);

const group = new Group();
group.name = 'boss.' + archName;
const body = new Group();
body.name = 'body';
group.add(body);

const named = { torso: PART.TORSO, legL: PART.LEG_L, legR: PART.LEG_R, armL: PART.ARM_L, armR: PART.ARM_R, head: PART.HEAD, jaw: PART.JAW };
const limb = isColossus ? ZOMBIES.brute.limb : models.limbParamsFor(baseModel);
const rig = {
archetype: archName, baseModel, scale, height: H, body, material, glowMaterial, armourMaterial, skin: null, armour: null, glow: null,
torso: null, head: null, jaw: null, armL: null, armR: null, legL: null, legR: null,
core: null, coreMaterial: null, plates: [], plateDirs: [], chains: [], shield: null, shieldMaterial: null,
limb, gaitFreq: limb.uFreq / Math.sqrt(scale), rest: {},
};
for (const name in named) {
const m = meshes.get(named[name]);
if (!m) continue;
m.name = name;
rig[name] = m;
}
if (!rig.torso || !rig.head) throw new Error('models: rig "' + archName + '" lacks a torso or head part');


const torso = rig.torso;
const tp = torso.position;
body.add(torso);
if (rig.legL) body.add(rig.legL);
if (rig.legR) body.add(rig.legR);
const torsoChildren = ['armL', 'armR', 'head'];
for (let i = 0; i < torsoChildren.length; i++) {
const m = rig[torsoChildren[i]];
if (!m) continue;
m.position.sub(tp);
torso.add(m);
}
if (rig.jaw) {
rig.jaw.position.set(rig.jaw.position.x - rig.head.position.x - tp.x, rig.jaw.position.y - rig.head.position.y - tp.y, rig.jaw.position.z - rig.head.position.z - tp.z);
rig.head.add(rig.jaw);
}

if (rig.armL) rig.armL.rotation.x = -limb.uArmRest;
if (rig.armR) rig.armR.rotation.x = -limb.uArmRest;


const coreGeo = new SphereGeometry(coreR, 14, 10);
owned.push(coreGeo);
const coreMat = glowMaterial;
const core = new Mesh(coreGeo, armourMaterial);
core.name = 'core';
const coreLocalY = BOSSES.coreY - tp.y;
core.position.set(0, coreLocalY, isColossus ? coreR * 0.3 : chestZ - tp.z - coreR * BOSS_ART.core.recess);
core.castShadow = false;
core.frustumCulled = false;
torso.add(core);
rig.core = core;
rig.coreMaterial = coreMat;



const plateMat = armourMaterial;
for (let i = 0; i < plateSpecs.length && i < BOSSES.plates; i++) {
const sp = plateSpecs[i];
const pg = plateGeometry(sp.w, sp.h, sp.d, sp.kind);
owned.push(pg);
const pm = new Mesh(pg, plateMat);
pm.name = 'plate' + i;
pm.position.set(sp.x - tp.x, sp.y - tp.y, sp.z - tp.z);
pm.rotation.set(sp.rx, sp.ry, sp.rz);
pm.castShadow = true;
pm.frustumCulled = false;
torso.add(pm);
rig.plates.push(pm);
rig.plateDirs.push(new Vector3(sp.dir[0], sp.dir[1], sp.dir[2]).normalize());
}

if (isColossus) {

const linkR = R.linkR * H, tube = R.linkTube * H;
const chainMat = armourMaterial;
const armSides = ['armL', 'armR'];
for (let k = 0; k < armSides.length; k++) {
const arm = rig[armSides[k]];
if (!arm) continue;
const geos = [];
for (let l = 0; l < R.chainLinks; l++) {
const link = new TorusGeometry(linkR, tube, 4, 10);
if (l % 2 === 1) link.rotateY(Math.PI / 2);
link.translate(0, -linkR - l * linkR * 1.45, 0);
geos.push(link);
}
const cg = mergeAll(geos, 'rig.chain');
owned.push(cg);
const chain = new Mesh(cg, chainMat);
chain.name = 'chain' + k;
arm.geometry.computeBoundingBox();
chain.position.set(0, arm.geometry.boundingBox.min.y + linkR * 0.5, 0);
chain.rotation.x = limb.uArmRest;
chain.castShadow = false;
chain.frustumCulled = false;
arm.add(chain);
rig.chains.push(chain);
}

const shieldGeo = new SphereGeometry(R.shieldR * H, 18, 12);
owned.push(shieldGeo);
const shieldMat = new MeshBasicMaterial({ color: c.shield, transparent: true, opacity: 0.28, depthWrite: false, blending: AdditiveBlending, toneMapped: false });
shieldMat.name = 'boss.shield';
models._ownedMaterials.push(shieldMat);
const shield = new Mesh(shieldGeo, shieldMat);
shield.name = 'shield';
shield.position.copy(core.position);
shield.visible = false;
shield.castShadow = false;
shield.frustumCulled = false;
torso.add(shield);
rig.shield = shield;
rig.shieldMaterial = shieldMat;
}


let geoCache = this._geo[archName];
if (!geoCache) geoCache = this._geo[archName] = {};
skinRig(group, body, rig, { body: material, glow: glowMaterial, armour: armourMaterial }, owned, geoCache);
group.traverse((o) => { if (o !== group && o.name) recordRest(rig.rest, o); });
group.userData.rig = rig;
return group;
}
}














const EMPTY_STATE = Object.freeze({});
const _rigEmissive = new Color();


function restNode(rig, node) {
const r = rig.rest[node.name];
if (!r) return;
node.position.set(r.px, r.py, r.pz);
node.rotation.set(r.rx, r.ry, r.rz);
}


export function animateRig(group, t, state) {
const rig = group.userData.rig;
if (!rig) return;
const st = state || EMPTY_STATE;
const speed = st.speed === undefined ? 1 : st.speed;
const k = clamp(speed, 0, 1.5);
const w = (t * Math.max(speed, 0) + (st.phase || 0)) * rig.gaitFreq * Math.PI * 2;
const sw = Math.sin(w);
const limb = rig.limb;
const kind = st.attackKind || '';
const attack = st.attack || 0;
const rest = rig.rest;

let legL = limb.uLegAmp * sw * k, legR = -limb.uLegAmp * sw * k;
let armL = -limb.uArmRest + limb.uArmAmp * sw * k;
let armR = -limb.uArmRest - limb.uArmAmp * sw * k;
let lean = st.lean || 0;
let headPitch = -limb.uLegAmp * 0.12 * Math.sin(2 * w) * k;
let jaw = clamp(st.jaw || 0, 0, 1);

if (attack > 0 && kind) {
const windup = clamp(attack / 0.7, 0, 1);
const strike = clamp((attack - 0.7) / 0.3, 0, 1);
if (kind === 'slam') {
armL = lerp(-limb.uArmRest, -2.9, windup) + 2.6 * strike; armR = armL;
lean += -0.2 * windup + 0.6 * strike;
jaw = Math.max(jaw, 0.6 * strike);
} else if (kind === 'stomp') {
legR = -0.9 * windup + 0.9 * strike;
lean += 0.12 * windup - 0.1 * strike;
} else if (kind === 'charge' || kind === 'lane') {
lean += 0.35 * windup;
armL = -limb.uArmRest - 0.6 * windup; armR = armL;
} else if (kind === 'spit3' || kind === 'rain') {
headPitch += -0.45 * windup + 0.8 * strike;
jaw = Math.max(jaw, 0.3 * windup + 0.7 * strike);
lean += -0.1 * windup + 0.2 * strike;
} else if (kind === 'car') {
armR = lerp(-limb.uArmRest, -3.0, windup) + 2.8 * strike;
lean += -0.2 * windup + 0.4 * strike;
} else if (kind === 'chew') {
jaw = Math.max(jaw, 0.5 + 0.5 * Math.abs(Math.sin(t * 8)));
lean += 0.3;
}
}

const dd = clamp(st.death || 0, 0, 1);
const fall = dd * dd * (3 - 2 * dd);
if (rig.legL) rig.legL.rotation.x = rest.legL.rx + legL * (1 - dd) - 0.9 * fall;
if (rig.legR) rig.legR.rotation.x = rest.legR.rx + legR * (1 - dd) - 0.9 * fall;
if (rig.armL) rig.armL.rotation.x = armL;
if (rig.armR) rig.armR.rotation.x = armR;
if (rig.head) rig.head.rotation.x = rest.head.rx + headPitch;
if (rig.jaw) rig.jaw.rotation.x = rest.jaw.rx + 0.7 * jaw;
rig.torso.position.y = rest.torso.py + limb.uBobAmp * rig.scale * Math.abs(sw) * k * (1 - dd);
rig.torso.rotation.x = rest.torso.rx + lean * (1 - dd);
rig.body.rotation.x = 1.35 * fall;
rig.body.position.y = -rig.height * 0.35 * fall * fall;


const rage = clamp(st.rage || 0, 0, 1);
rig.core.scale.setScalar(1 + 0.08 * Math.sin(t * (4 + 4 * rage)) * (1 - dd));
if (rig.shield) {
const sh = clamp(st.shield || 0, 0, 1);
rig.shield.visible = sh > 0.001;
if (rig.shield.visible) {
rig.shieldMaterial.opacity = 0.12 + 0.22 * sh + 0.06 * Math.sin(t * 6);
rig.shield.scale.setScalar(1 + 0.03 * Math.sin(t * 3));
}
}


const po = clamp(st.platesOff || 0, 0, 1);
for (let i = 0; i < rig.plates.length; i++) {
const pm = rig.plates[i];

if (po <= 0) { pm.visible = true; pm.scale.setScalar(1); restNode(rig, pm); continue; }
if (po >= 1) { pm.visible = false; pm.scale.setScalar(0); continue; }
const r = rest[pm.name];
const dir = rig.plateDirs[i];
const fly = po * (3 + i * 0.5) * rig.scale;
pm.visible = true;
pm.scale.setScalar(1);
pm.position.set(r.px + dir.x * fly, r.py + dir.y * fly * (1 - po) - po * po * 4 * rig.scale, r.pz + dir.z * fly);
pm.rotation.set(r.rx + po * 6 * (i % 2 ? 1 : -1), r.ry + po * 4, r.rz + po * 3);
}


for (let i = 0; i < rig.chains.length; i++) {
const ch = rig.chains[i];
const r = rest[ch.name];
ch.rotation.z = r.rz + Math.sin(t * 1.3 + i * 2.1) * 0.15 + sw * 0.1 * k;
ch.rotation.x = r.rx + Math.cos(t * 0.9 + i) * 0.1 - lean * 0.5;
}


const hitTime = st.hitTime === undefined ? IANIM_NEVER : st.hitTime;
const flash = Math.max(0, 1 - (t - hitTime) / ZOMBIES.common.hitFlash);
_rigEmissive.setHex(PALETTE.boss.rage);
const rr = rage * (0.35 + 0.15 * Math.sin(t * 5));
rig.material.emissive.setRGB(_rigEmissive.r * rr + flash, _rigEmissive.g * rr + flash, _rigEmissive.b * rr + flash);
if (rig.armourMaterial) rig.armourMaterial.emissive.copy(rig.material.emissive);
}
