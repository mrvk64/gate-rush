// js/bossrig.js — GATE RUSH: a sculpted form (bossforms.js) as a rig in the game (1.8.0).
//
// sculptRig() turns a form into what boss.js poses: a Bone per joint (torso, head, jaw, arms, legs, core, plates, chains under their own
// names), the body as ONE SkinnedMesh 'skin', everything that glows as a second one, 'glow', and for the Colossus and Prime the 'shield'
// around them. It is a generator: boss.js runs it in slices long before the boss walks in (BossSystem.want / work).
//
// The materials belong to the UNIT, not to the rig (BossSkin: unit 0, and unit 1 for the second twin; a unit wears one rig at a time).
// They exist from the boot on, worn by a stand-in of a few triangles (standIn) that stays hidden in the scene: so their programs, night
// variants included, take part in every pre-compile and warm-up of render.js, and boss.js can rehearse a fight before any rig is built.
//
// Light: the vertex colours carry the baked shading; the body adds a key light wrapped around him and a rim, both in the district's colours
// (render.uniforms.uBossHero / uBossRim, BOSS_LOOK.light), so he stands out on every tier. uMood brightens his own colours: x a hit (around
// uHit, a point of his body at rest: where the bullet struck), y the wind-up of an attack, z rage (hotter in the raw flesh), w the glowing edges of the armour that is about to tear off (1.8.0; its vertices: aSurf.w + 2).
// uShow is the light that breaks out of him before he bursts (1.8.0, bossacts.js die). uAct is what an act can make of his skin: x stone up to this
// height (m of the form at rest), y how dark he is (bossacts.js stone, dark).
import {
  AdditiveBlending, Bone, BufferAttribute, BufferGeometry, Color, Euler, Group, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  Quaternion, Skeleton, SkinnedMesh, SphereGeometry, Vector2, Vector3, Vector4,
} from 'three';
import { sculptForm } from './bosskit.js';
import * as HULK from './bossforms.js';
import * as QUEEN from './form_queen.js';
import * as JUGG from './form_jugg.js';
import * as COLOSSUS from './form_colossus.js';
import * as TWINS from './form_twins.js';
import * as PRIME from './form_prime.js';
import { C, learn, showOf } from './bossacts.js';
import { BOSS_LOOK, BOSSES, PALETTE, ZOMBIES } from './data.js';
import { clamp } from './util.js';

/** Every form there is: root → generator function (bossforms.js explains what it returns). A new form file joins here; what its forms act in their own way (ACTS) goes to bossacts.js. */
const FORMS = {};
for (const file of [HULK, QUEEN, JUGG, COLOSSUS, TWINS, PRIME]) for (const root in file.FORMS) { FORMS[root] = file.FORMS[root]; learn(root, file.ACTS[root]); }
/** … and what everyone acts who stands in for them (standIn, bruteRig): the common acts, on the joints every boss has. The camera stays with the squad: two Brutes do not fit into its picture from close by. */
learn('brute', { enter: { cam: '0 0' } });
const SHIELDED = ['colossus', 'prime', 'brute'];    // whose rig has a shield: the bosses who raise one, and who stands in for them
const M = BOSS_LOOK.mood, REST = new Float32Array(Object.keys(C).length), ONE = [1, 1, 1], IDENTITY = new Quaternion(), _p = new Vector3(), _e = new Euler(), _m = new Matrix4(), _q = new Quaternion();
const f2 = (v) => v.toFixed(2);

/** The body's material: vertex colours with their own roughness / metalness / glow / facets (aSurf), lit as described above. */
function bodyMaterial(hero, rim, mood, show, hit, act) {
  const m = new MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: 1, metalness: 1 }), U = { uHero: hero, uRim: rim, uMood: { value: mood }, uShow: { value: show }, uHit: { value: hit }, uAct: { value: act } };
  m.name = 'boss.body';
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aSurf;\nvarying vec4 vSurf;\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvSurf = aSurf;\n\tvAt = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vSurf;\nvarying vec3 vAt;\nuniform vec3 uHero, uRim, uShow;\nuniform vec4 uMood;\nuniform vec2 uHit, uAct;\n'
      + 'float wild() { vec3 q = vAt * 2.3; return abs( sin( q.x + 1.6 * sin( q.y * 1.3 + q.z ) ) + sin( q.y * 1.2 + 1.5 * sin( q.z * 1.1 + q.x * 1.4 ) ) ); }')   // 0 along wild lines: the cracks he bursts at
      // Colour, metal and glow stay inside what the vertices carry (colour up to 1.6): with MSAA a pixel on the rim of a plate seen edge-on reads them far outside it, thousands bright, and the bloom made a white ball of it.
      .replace('#include <roughnessmap_fragment>', 'diffuseColor.rgb = clamp( diffuseColor.rgb, 0.0, 2.0 ); float roughnessFactor = vSurf.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = saturate( vSurf.y );')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n\tnormal = normalize( mix( normal, normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) ), vSurf.w - 2.0 * step( 1.5, vSurf.w ) ) );')
      .replace('#include <emissivemap_fragment>', /* glsl */`#include <emissivemap_fragment>
	{
		vec3 c = diffuseColor.rgb, own = c * saturate( vSurf.z ); float lit = saturate( 2.0 - vSurf.x );   // (roughness 2: a road, no rim)
		if ( uAct.x + uAct.y > 0.0 ) {   // only in an act: stone from the feet up, first along the cracks; dark, and the light comes back from the top down
			float w = wild(), s = smoothstep( 0.0, 0.12, uAct.x - vAt.y - 0.1 - 0.25 * w ), d = clamp( 2.5 * uAct.y - 0.19 * vAt.y, 0.0, 1.0 );
			c = mix( c, vec3( 0.13 + 0.5 * dot( c, vec3( 0.3, 0.6, 0.1 ) ) ) * ( 0.35 + 0.65 * smoothstep( 0.0, 0.16, w ) ), s ) * ( 1.0 - d );
			own *= 1.0 - s; lit *= 1.0 - 0.9 * d; s = max( s, d );
			diffuseColor.rgb = c; roughnessFactor = mix( roughnessFactor, 1.0, s ); metalnessFactor *= 1.0 - s;
		}
		float key = saturate( dot( normal, vec3( - 0.424, 0.707, 0.566 ) ) * 0.6 + 0.4 ), edge = 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) ), e2 = edge * edge;
		float raw = smoothstep( 0.5, 0.8, ( c.r - c.g ) / ( c.r + 0.004 ) ) * smoothstep( 0.2, 0.4, c.b / ( c.r + 0.004 ) );   // open flesh, wounds: red with some blue in it (rust has none)
		vec3 e = c * uHero * key * key * 0.55 + uRim * e2 * edge * smoothstep( - 0.25, 0.7, normal.y + 0.25 * abs( normal.x ) ) * 0.55 * ( 0.35 + c ) * lit;
		e += own * ( 1.3 + ${f2(M.windupGlow)} * uMood.y );
		vec2 h = vAt.xy - uHit; e += c * uMood.x * ${f2(M.flash)} * exp( - dot( h, h ) * ${f2(1 / (M.flashR * M.flashR))} );
		e += ( c + vec3( 0.03, 0.006, 0.0 ) ) * vec3( 1.0, 0.55, 0.8 ) * raw * ( uMood.y * ${f2(M.windupFlesh)} + uMood.z * ${f2(M.rageFlesh)} ) + c * vec3( 1.0, 0.35, 0.12 ) * uMood.z * ${f2(M.rageSkin)};
		if ( uShow.x + uMood.w > 0.0 ) {   // only while he loses his armour or dies
			float g = max( uShow.x, max( uShow.y, uShow.z ) );
			e += uShow * ( 0.05 + 2.4 * smoothstep( 0.05 + 0.22 * g, 0.0, wild() ) ) + vec3( 1.0, 0.42, 0.1 ) * step( 1.5, vSurf.w ) * uMood.w * ( 0.12 + 2.2 * e2 );
		}
		totalEmissiveRadiance += e;
	}`);
  };
  m.customProgramCacheKey = () => 'gr:bossbody';
  return m;
}

/** What unit `slot` wears. uniforms = render.uniforms (the district's light), glow = a glow material of its own (models.bossGlowMaterial). */
export class BossSkin {
  constructor(slot, uniforms, glow) {
    const u = uniforms || {};
    this.slot = slot;
    this.mood = new Vector4(0, 0, 0, 0); this.show = new Vector3(); this.hit = new Vector2(); this.act = new Vector2();
    this.body = bodyMaterial(u.uBossHero || { value: new Color(1, 1, 1) }, u.uBossRim || { value: new Color(1, 1, 1) }, this.mood, this.show, this.hit, this.act);
    this.glow = glow;
    this.cols = glow.userData.glowCols;             // brightness of 0 eyes and 1 sacs (their colours are in the vertices), 2 the core's colour
    this.shield = new MeshBasicMaterial({ color: PALETTE.boss.shield, vertexColors: true, transparent: true, opacity: BOSSES.anim.shieldOpacity, depthWrite: false, blending: AdditiveBlending, toneMapped: false });
    this.shield.name = 'boss.shield';
  }
}

/**
 * What boss.js asks of a sculpted rig. Per frame: nothing here allocates. Every form has the joints torso, chest, head, jaw, core and, on both
 * sides, arm, delt, fore, hand, leg, shin; a foot is optional.
 */
export class SculptRig {
  constructor(root, skin, by, bones, look, anim) {
    this.root = root; this.skin = skin; this.by = by; this.anim = anim || null;
    this.a = { raise: 0.5, swing: 0.5, gait: 0.5, t: 0.5, jaw: 0.5, loose: false };
    this.halves = [];                               // [bone, the bone whose turn it shares half-way] …
    for (const d of bones) if (d.half) this.halves.push(by[d.name], by[d.half]);
    this.rest = bones.map((d) => by[d.name]);       // every joint, with its parent and place at rest: rest()
    for (const b of this.rest) { b.userData.at = b.position.clone(); b.userData.under = b.parent; }
    this.trunk = bones.filter((d) => !d.parent).map((d) => by[d.name]); this.sides = ['L', 'R'].map((s) => this._side(by, s));
    this.hip = by.legL.position.x; this.stride = BOSS_LOOK.life.stride * (this.sides[0].l1 + this.sides[0].l2);
    this.core = new Color(look.core === undefined ? PALETTE.boss.core : look.core);   // also the colour of his point light
    this.hot = this.core.clone().lerp(new Color(PALETTE.boss.rage), 0.5);             // … and that light's colour in rage
    this.coreK = look.coreK || PALETTE.boss.coreEmissive;
    this.boil = look.sacs === undefined ? M.boil : ONE;                               // boils and eggs in the green of the goo; lamps and tubes keep their colour
    this.wind = 0.5; this.rage = 0.5; this.wind = 0; this.rage = 0;                   // eased by boss.js (_sculptMood)
    this.alive = 0.5; this.alive = 1;               // 0 = all of him is stone: no rage, no glow, no light of his own
    this.mouthAt = new Vector3(); this.gripL = new Vector3(); this.gripR = new Vector3();   // in the jaw's / the hands' space (measure)
    this.skull = new Vector3(); this.skullR = new Vector3(1, 1, 1); this.top = 6; this.tall = 7;     // its middle in the head's space, half its size; the height of its top (crown, horns) and of all of him
    this.loose = false; this.side = 0; this.lies = 0;   // only the head is left (behead); to which side of the road it goes (±1), where there it comes to rest (m from him: boss.js)
    this.head = loosePart(by.head, this.skull); this.kept = loosePart(null, new Vector3());   // what is left then; kept: the joint his death keeps (keep), `edge` = its points (measure)
    this.plateR = [0, 0, 0, 0];                     // how far each plate reaches from its joint
    this.meshes = []; this.cells = 1;               // cells = the cell size factor it was built with
  }

  /** The joints of one side and the lengths and angles of its leg: hip, knee, ankle (a form without a foot bone: a little above the road). */
  _side(by, s) {
    const leg = by['leg' + s], shin = by['shin' + s], foot = by['foot' + s] || null, k = shin.position, y = foot ? foot.position.y : 0.35 - leg.position.y - k.y, z = foot ? foot.position.z : 0;
    return { arm: by['arm' + s], fore: by['fore' + s], hand: by['hand' + s], leg, shin, foot, l1: Math.hypot(k.y, k.z), l2: Math.hypot(y, z), a1: Math.atan2(k.z, -k.y), a2: Math.atan2(z, -y), ty: k.y + y, tz: k.z + z };
  }

  /** Puts every joint where the pose p says (bossacts.js C); trail = the arms' angles as forearms and hands still have them. The form's own movement comes last. */
  pose(p, trail, gait, t) {
    if (this.loose) this._remains(p); else this._stand(p, trail, t);
    if (this.anim === null) return;
    const a = this.a;
    a.raise = clamp((p[C.armL] + p[C.armR]) / 4.4, -0.1, 1.2); a.swing = clamp((p[C.footL] - p[C.footR]) / (2 * this.stride), -1, 1); a.gait = gait; a.t = t; a.jaw = p[C.jaw] / 0.7; a.loose = this.loose;
    this.anim(this.by, a, p);
  }

  _stand(p, trail, t) {
    const by = this.by, q = p[C.shake], n1 = Math.sin(t * 43) * q, n2 = Math.sin(t * 57 + 1) * q, n3 = Math.sin(t * 71 + 2) * q, T = by.torso, H = by.head, ch = by.chest;
    const down = p[C.down], sway = p[C.sway], back = p[C.z] - 0.35 * p[C.lean], kt = 1 + p[C.belly], kc = 1 + p[C.puff];
    let at = T.userData.at;
    T.position.set(at.x + sway, at.y - down, at.z + back);
    T.rotation.set(p[C.lean], 0, p[C.roll]);
    T.scale.setScalar(kt);
    ch.rotation.set(p[C.chest] + 0.015 * n1, p[C.twist] + 0.02 * n2, p[C.crane]);
    ch.scale.setScalar(kc);
    at = H.userData.at;
    H.position.set(at.x, at.y - p[C.sunk], at.z + p[C.neck]);
    H.rotation.set(p[C.nod] + 0.05 * n1, p[C.look] + 0.05 * n2, p[C.tilt] + 0.04 * n3);
    H.scale.setScalar(1 / (kt * kc));
    by.jaw.rotation.x = p[C.jaw] + 0.09 * n3;
    for (let i = 0; i < 2; i++) {
      const s = this.sides[i], x = i ? -1 : 1, arm = p[C.armL + i], up = arm > 0 ? arm : 0;
      s.arm.rotation.set(-arm + 0.05 * (i ? n2 : n1), 0, x * (p[C.outL + i] + 0.04 * n3)); s.arm.scale.setScalar(1 / (0.35 + 0.65 * kt * kc));
      s.fore.rotation.set(-p[C.bend] - 0.18 * up + 0.55 * (arm - trail[i]) + 0.05 * (i ? n1 : n3), 0, x * 0.04 * up);
      s.hand.rotation.x = -p[C.hand] - 0.14 * up + 0.7 * (trail[i] - trail[i + 2]);
      this._leg(s, p[C.liftL + i] + down, p[C.footL + i] - back, p[C.offL + i], down, sway, back);
    }
    const h = this.halves;
    for (let i = 0; i < h.length; i += 2) h[i].quaternion.copy(h[i + 1].quaternion).slerp(IDENTITY, 0.5);
  }

  /** One leg between the hip and a foot that stands `up` and `fwd` metres from its place at rest, seen from the hip, and `off` to his left. */
  _leg(s, up, fwd, off, down, sway, back) {
    const l1 = s.l1, l2 = s.l2, y = s.ty + up, z = s.tz + fwd, d = clamp(Math.hypot(y, z), Math.abs(l1 - l2) + 0.05, (l1 + l2) * 0.999), at = s.leg.userData.at;
    const to = Math.atan2(z, -y), a1 = to + Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), a2 = to - Math.acos(clamp((l2 * l2 + d * d - l1 * l1) / (2 * l2 * d), -1, 1));
    s.leg.position.set(at.x + sway, at.y - down, at.z + back);
    s.leg.rotation.set(s.a1 - a1, 0, (off - sway) / d);
    s.shin.rotation.x = s.a2 - a2 - s.leg.rotation.x;
    if (s.foot !== null) s.foot.rotation.x = a2 - s.a2;
  }

  /** His death keeps joint `name` (if he has it): it leaves the body where it is now — or, if it flew off with his armour and is gone, where it sat on him. */
  keep(name) {
    const K = this.by[name], body = this.by.torso.parent;
    if (!K) return;
    let gone = K;
    while (gone !== null && gone.visible) gone = gone.parent;                // (boss.js hides a torn plate that is gone)
    if (gone !== null) { gone.userData.under.add(gone); home(gone); }
    for (let b = K; b !== null && b !== body; b = b.parent) if (b.scale.x === 0) b.scale.setScalar(1);   // a prop he did not show until now (a plate in flight hangs on the scene)
    body.attach(K);
    if (gone !== null && gone !== K) gone.scale.setScalar(0);
    K.visible = false;                                                       // … and leaves alone what is hidden: this is not armour any more
    this.kept.b = K;
  }

  /**
   * The body is gone: every other joint shrinks to nothing at the neck, and the head goes its own way, to the right (side 1) or to the left (-1); the
   * part he keeps stays too. p, yaw = how the whole body stands now; soft: the head starts turned as it is held, else upright.
   */
  behead(side, p, yaw, soft) {
    if (this.loose) return;
    this.by.torso.parent.attach(this.by.head);
    this.loose = true; this.side = side;
    _q.setFromEuler(_e.set(p[C.tip], yaw, 0, 'XYZ'));
    this._let(this.head, p); if (this.kept.b !== null) this._let(this.kept, p);
    if (!soft) this.head.held.identity();
  }

  /** Part P comes off the body as that stands (turned by _q, lifted and squashed by p): `from` = where its middle is, but the height is that of its lower edge; `held` = how it is turned. */
  _let(P, p) {
    const k = 1 + 0.5 * p[C.squash], b = P.b, f = P.from.copy(P.mid).applyQuaternion(b.quaternion).add(b.position);
    f.set(f.x * k, f.y * (1 - p[C.squash]), f.z * k).applyQuaternion(_q);
    f.y += p[C.y] + p[C.hub] * (1 - Math.cos(p[C.tip])) - this._under(P, P.held.multiplyQuaternions(_q, b.quaternion)); f.z -= p[C.hub] * Math.sin(p[C.tip]);
  }

  /** How far part P reaches below its middle when it is turned by q: the head as an ellipsoid, the part he keeps by its points. */
  _under(P, q) {
    const e = _m.makeRotationFromQuaternion(q).elements, r = this.skullR, m = P.mid, E = P.edge;
    if (P === this.head) return Math.hypot(e[1] * r.x, e[5] * r.y, e[9] * r.z);
    let low = 0;
    for (let i = 0; i < E.length; i += 3) low = Math.min(low, e[1] * (E[i] - m.x) + e[5] * (E[i + 1] - m.y) + e[9] * (E[i + 2] - m.z));
    return -low;
  }

  /** What is left of him, each part on its own way; the rest at the neck, too small to see. */
  _remains(p) {
    const H = this.by.head, K = this.kept;
    this._alone(this.head, p[C.hk], p[C.hx], p[C.hy], p[C.hz], p[C.htip], p[C.hturn], p[C.hroll]);
    this.by.jaw.rotation.x = p[C.jaw];
    if (K.b !== null) this._alone(K, 1 + p[C.ky], p[C.kx], 0, p[C.kz], p[C.ktip], p[C.kturn], -p[C.kroll]);
    for (const b of this.trunk) if (b !== K.b) { b.position.copy(H.position); b.scale.setScalar(0); }
  }

  /** Part P with the share k left of the height it came off at, and with it of the place and the turn it had: x = the share of the way to where the head comes to rest, y above the road, z along it. */
  _alone(P, k, x, y, z, tip, turn, roll) {
    const q = P.b.quaternion.setFromEuler(_e.set(tip, turn, this.side > 0 ? roll : -roll, 'YXZ')).multiply(_q.identity().slerp(P.held, clamp(k, 0, 1))), f = P.from;
    _p.copy(P.mid).applyQuaternion(q);
    P.b.position.set(f.x * k + this.lies * x - _p.x, this._under(P, q) + f.y * k + y - _p.y, f.z * k + z - _p.z);
    P.b.scale.setScalar(1);
  }

  /** The middle of the skull in the world. */
  skullAt(out) { return this._point(this.by.head, this.skull, out); }
  /** … and of the part he keeps. */
  keptAt(out) { return this._point(this.kept.b, this.kept.mid, out); }

  /** Every joint back in its place. */
  whole() {
    for (const b of this.rest) {
      if (b.parent !== b.userData.under) b.userData.under.add(b);
      home(b); b.visible = true;
    }
    this.loose = false; this.kept.b = null;
  }

  /** His colours for this frame: flash, wind and rage 0–1, pulse and breath 0–1 (the heart, the boils); p = the pose (eyes, core, glow, heat). */
  mood(flash, wind, rage, pulse, breath, p) {
    const alive = this.alive = 1 - clamp(p[C.stone] / this.top, 0, 1);
    rage *= alive;
    const c = this.skin.cols, hot = rage * (0.75 + 0.25 * pulse), E = M.rageEyes, q = this.core, gl = p[C.glow] * M.burst;
    const e = M.eyes * (1 + M.windupEyes * wind) * Math.max(0, 1 + p[C.eyes]), s = alive * (M.sacs[0] + (M.sacs[1] - M.sacs[0]) * breath) * (1 + M.windupSacs * wind + gl);
    const k = alive * this.coreK * M.core * (0.8 + 0.4 * pulse) * (1 + M.windupCore * wind + M.rageCore * rage) * Math.max(0, 1 + p[C.core]), w = M.windupWhite * wind + M.rageWhite * hot;
    this.skin.mood.set(flash, wind, rage * (0.7 + 0.3 * pulse), p[C.heat]);
    this.skin.show.set((q.r + 0.15) * gl, (q.g + 0.1) * gl, (q.b + 0.03) * gl); this.skin.act.set(p[C.stone], p[C.dark]);
    c[0].set(e * (1 + (E[0] - 1) * hot), e * (1 + (E[1] - 1) * hot), e * (1 + (E[2] - 1) * hot));
    c[1].fromArray(this.boil).multiplyScalar(s);
    c[2].set((q.r + w) * k, (q.g + w * 0.6) * k, (q.b + w * 0.35) * k);
  }

  /** At rest: no hit, no wind-up, no rage. */
  calm() { this.wind = 0; this.rage = 0; this.mood(0, 0, 0, 0.5, 0.5, REST); }

  /** The middle of his open mouth in the world: half-way between the upper teeth and the jaw. */
  mouth(out) {
    const j = this.by.jaw;
    return this._point(this.by.head, out.copy(this.mouthAt).applyEuler(_e.set(j.rotation.x / 2, 0, 0)).add(j.position), out);
  }
  /** The point between his hands in the world: what he lifts to throw. */
  hands(out) {
    this._point(this.by.handL, this.gripL, _p); this._point(this.by.handR, this.gripR, out);
    return out.add(_p).multiplyScalar(0.5);
  }
  _point(bone, at, out) { bone.updateWorldMatrix(true, false); return out.copy(at).applyMatrix4(bone.matrixWorld); }

  dispose() { for (const m of this.meshes) { m.geometry.dispose(); if (m.skeleton) m.skeleton.dispose(); } }
}

/** A joint at rest. */
function home(b) { b.position.copy(b.userData.at); b.rotation.set(0, 0, 0); b.scale.setScalar(1); }

/** What stays when the body is gone: joint b with its middle `mid` in its own space (SculptRig._let, _alone). */
const loosePart = (b, mid) => ({ b, mid, from: new Vector3(), held: new Quaternion(), edge: [] });

/** Generator: bones, meshes and the SculptRig of a built form, as a Group (userData.sculpt). A = the form's result { sc: { bones }, look, anim }. */
function* assemble(root, A, geo, glow, skin) {
  const group = new Group(), body = new Group(), defs = {}, by = {}, bones = [];
  group.name = 'boss.' + root; body.name = 'body'; group.add(body);
  for (const d of A.sc.bones) {
    const b = new Bone(), p = d.parent ? defs[d.parent] : { x: 0, y: 0, z: 0 };
    b.name = d.name; b.position.set(d.x - p.x, d.y - p.y, d.z - p.z);
    (d.parent ? by[d.parent] : body).add(b);
    defs[d.name] = d; by[d.name] = b; bones.push(b);
  }
  group.updateMatrixWorld(true);
  yield;
  const skeleton = new Skeleton(bones), S = new SculptRig(root, skin, by, A.sc.bones, A.look || {}, A.anim);
  for (const [name, g, m] of [['skin', geo, skin.body], ['glow', glow, skin.glow]]) {
    const o = new SkinnedMesh(g, m);
    o.name = name; o.frustumCulled = false; o.castShadow = name === 'skin'; o.receiveShadow = false;
    body.add(o); o.updateMatrixWorld(true); o.bind(skeleton, o.matrixWorld);
    S.meshes.push(o);
  }
  yield;
  const box = yield* measure(geo, A.sc.bones, defs, S);
  if (SHIELDED.indexOf(root) >= 0) {
    const t = defs.torso, g = new SphereGeometry(1, 32, 20), o = new Mesh(g, skin.shield), k = M.shield / 2, N = g.attributes.normal, C = new Float32Array(N.count * 3);
    g.scale((box[3] - box[0]) * k, (box[4] - box[1]) * k, (box[5] - box[2]) * k);
    // a bubble: bright at the edge the camera sees (it always stands in front of him, a little above), clear in the middle
    for (let i = 0; i < N.count; i++) { const e = 1 - Math.max(0, N.getY(i) * 0.3 + N.getZ(i) * 0.954); C.fill(M.bubble[0] + M.bubble[1] * e * e, i * 3, i * 3 + 3); }
    g.setAttribute('color', new BufferAttribute(C, 3));
    o.name = 'shield'; o.visible = false; o.frustumCulled = false; o.castShadow = o.receiveShadow = false;
    o.position.set((box[0] + box[3]) / 2 - t.x, (box[1] + box[4]) / 2 - t.y, (box[2] + box[5]) / 2 - t.z);
    by.torso.add(o); S.meshes.push(o);
  }
  group.userData.sculpt = S;
  return group;
}

/**
 * Generator: the bounds of the skin; on the way what S.mouth(), S.hands() and the head on its own use — the front of the jaw's upper edge, the
 * middle of each hand, the skull with its jaw —, how far each plate reaches, and a mark on its vertices (aSurf.w + 2: their edges can glow); the
 * points of the part his death keeps. A joint called prop… (and what hangs on it) is there only in an act (the form's anim scales it): his size does not count it.
 */
function* measure(geo, bones, defs, S) {
  const P = geo.attributes.position.array, J = geo.attributes.skinIndex.array, U = geo.attributes.aSurf.array, n = P.length / 3, id = (k) => bones.findIndex((b) => b.name === k), box = NONE.slice(), skull = NONE.slice();
  const jaw = id('jaw'), head = id('head'), hands = [id('handL'), id('handR')], m = [-1e9, -1e9, 0, 0], h = [[0, 0, 0, 0], [0, 0, 0, 0]];
  const part = (re) => bones.map((b) => { for (let d = b; d; d = defs[d.parent]) if (re.test(d.name)) return d; return null; }), plate = part(/^plate/), prop = part(/^prop/), keep = part(new RegExp(`^${showOf(S.root, 'die').keep}$`)), at = NONE.slice();
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], b = J[i * 4];
    if (prop[b] === null) grow(box, x, y, z);
    if (keep[b] !== null) { const o = keep[b], q = [x - o.x, y - o.y, z - o.z]; S.kept.edge.push(...q); grow(at, ...q); }
    const d = plate[b];
    if (d !== null) { const k = d.name.slice(5) - 1; U[i * 4 + 3] += 2; S.plateR[k] = Math.max(S.plateR[k], Math.hypot(x - d.x, y - d.y, z - d.z)); }
    if ((b === head || b === jaw) && U[i * 4 + 2] < 0.5) grow(skull, x, y, z);          // (what glows is goo)
    if (b === jaw) { if (y > m[0]) m[0] = y; if (z > m[1]) m[1] = z; m[2] += x; m[3]++; }
    for (let k = 0; k < 2; k++) if (b === hands[k]) { const q = h[k]; q[0] += x; q[1] += y; q[2] += z; q[3]++; }
    if ((i & 4095) === 4095) yield;
  }
  S.tall = box[4];
  S.kept.mid.set((at[0] + at[3]) / 2, (at[1] + at[4]) / 2, (at[2] + at[5]) / 2);
  if (m[3] > 0) {
    S.top = skull[4];
    S.mouthAt.set(m[2] / m[3] - defs.jaw.x, m[0] - 0.2 - defs.jaw.y, m[1] - 0.35 - defs.jaw.z);
    S.skull.set((skull[0] + skull[3]) / 2 - defs.head.x, (skull[1] + skull[4]) / 2 - defs.head.y, (skull[2] + skull[5]) / 2 - defs.head.z);
    S.skullR.set((skull[3] - skull[0]) * 0.46, (skull[4] - skull[1]) * 0.46, (skull[5] - skull[2]) * 0.46);
  }
  for (let k = 0; k < 2; k++) if (h[k][3] > 0) { const d = defs[k ? 'handR' : 'handL'], q = h[k]; (k ? S.gripR : S.gripL).set(q[0] / q[3] - d.x, q[1] / q[3] - d.y, q[2] / q[3] - d.z); }
  return box;
}
const NONE = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
function grow(b, x, y, z) {
  if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (z < b[2]) b[2] = z;
  if (x > b[3]) b[3] = x; if (y > b[4]) b[4] = y; if (z > b[5]) b[5] = z;
}

/** Generator: builds form `root` with its cells × `cells` and returns its rig: a Group wearing `skin`, userData.sculpt = its SculptRig. */
export function* sculptRig(root, cells, skin) {
  const r = yield* sculptForm(FORMS[root], cells);
  const group = yield* assemble(root, r.A, r.geo, r.glow, skin);
  group.userData.sculpt.cells = cells;
  return group;
}

// Every joint boss.js and the acts ask for, where the zombies' Brute has it at the size of a boss (bruteRig; to a stand-in the places mean nothing).
const joint = (name, parent, x, y, z, half = null) => ({ name, parent, x, y, z, half });
const JOINTS = [joint('torso', null, 0, 2.5, 0), joint('chest', 'torso', 0, 3.5, 0), joint('head', 'chest', 0, 5.35, 0.9), joint('jaw', 'head', 0, 5.4, 0.95), joint('core', 'chest', 0, 4.2, 1.2)];
for (const [s, k] of [['L', 1], ['R', -1]]) {
  JOINTS.push(joint('arm' + s, 'chest', 1.7 * k, 5.2, 0.2), joint('delt' + s, 'chest', 1.7 * k, 5.2, 0.2, 'arm' + s), joint('fore' + s, 'arm' + s, 2.1 * k, 4, -0.2), joint('hand' + s, 'fore' + s, 2.3 * k, 2.9, -0.45),
    joint('leg' + s, null, 0.7 * k, 2.2, -0.2), joint('shin' + s, 'leg' + s, 0.75 * k, 1.15, 0), joint('foot' + s, 'shin' + s, 0.8 * k, 0.35, -0.3));
}
/** The joints of the Brute's parts (models.js PART) from the top down, between them the height at which one takes over from the other, BLEND m to both sides of it. */
const CHAINS = [['chest', 3.5, 'torso'], ['legL', 1.15, 'shinL', 0.35, 'footL'], ['legR', 1.15, 'shinR', 0.35, 'footR'], ['armL', 4, 'foreL', 2.9, 'handL'], ['armR', 4, 'foreR', 2.9, 'handR'], ['head'], null, ['jaw']], BLEND = 0.3;

/**
 * Generator: who comes when a form cannot be sculpted (boss.js _slice): the zombies' own Brute (`brute` = models.geo.brute; its eyes: aPart + .5), grown to a boss
 * and turned to the squad, on the joints every boss has. So all of it works with him: the common acts, blows, the car in his hands, the shield, his head on the road.
 */
export function* bruteRig(brute, skin) {
  const k = BOSSES.rigHeight / ZOMBIES.brute.height, geo = brute.clone().rotateY(Math.PI).scale(k, k, k), glow = new BufferGeometry(), part = brute.attributes.aPart, n = part.count, body = [], eyes = [];
  const U = new Float32Array(n * 4), J = new Uint16Array(n * 4), W = new Float32Array(n * 4), id = (name) => JOINTS.findIndex((b) => b.name === name);
  for (let i = 0; i < n; i++) {
    const c = CHAINS[Math.floor(part.getX(i))], y = geo.attributes.position.getY(i);
    let j = 0;
    while (j + 2 < c.length && y < c[j + 1] - BLEND) j += 2;
    const t = j + 2 < c.length ? clamp((c[j + 1] - y) / BLEND * 0.5 + 0.5, 0, 1) : 0;
    U[i * 4] = 0.85;
    J[i * 4] = id(c[j]); J[i * 4 + 1] = id(c[j + 2] || c[j]); W[i * 4] = 1 - t; W[i * 4 + 1] = t;
  }
  for (const v of geo.index.array) (part.getX(v) % 1 === 0.5 ? eyes : body).push(v);
  geo.deleteAttribute('aPart').deleteAttribute('aPivot').setAttribute('skinIndex', new BufferAttribute(J, 4)).setAttribute('skinWeight', new BufferAttribute(W, 4)).setIndex(body);
  for (const name in geo.attributes) glow.setAttribute(name, geo.attributes[name]);
  glow.setAttribute('aGlow', new BufferAttribute(new Float32Array(n), 1)).setIndex(eyes);
  geo.setAttribute('aSurf', new BufferAttribute(U, 4));
  return yield* assemble('brute', { sc: { bones: JOINTS } }, geo, glow, skin);
}

/** A hidden rig of a few small triangles with every joint, plate and chain there is, wearing `skin` (see the top of the file). */
export function standIn(skin) {
  const bones = JOINTS.slice();
  for (let i = 1; i <= BOSSES.plates; i++) bones.push(joint('plate' + i, 'torso', 0, 3, 0));
  bones.push(joint('chain1', 'torso', 0, 2.5, 0), joint('chain2', 'torso', 0, 2.5, 0));
  const tri = (k, n, v) => {
    const g = new BufferGeometry(), set = (name, size, a) => g.setAttribute(name, new BufferAttribute(a, size));
    set('position', 3, new Float32Array([-0.1, 4, 0, 0.1, 4, 0, 0, 4.2, 0])); set('normal', 3, new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1])); set('color', 3, new Float32Array(9).fill(0.5));
    set(k, n, new Float32Array(3 * n).fill(v)); set('skinIndex', 4, new Uint16Array(12)); set('skinWeight', 4, new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]));
    g.setIndex(new BufferAttribute(new Uint16Array([0, 1, 2]), 1));
    return g;
  };
  const gen = assemble('brute', { sc: { bones } }, tri('aSurf', 4, 0.5), tri('aGlow', 1, 0), skin);
  let r; do r = gen.next(); while (!r.done);
  r.value.name = 'boss.standin' + skin.slot;
  return r.value;
}
