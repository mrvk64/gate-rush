// js/form_twins.js — GATE RUSH: the HULK TWINS (1.8.0). Two brothers of the Hulk in the same mechanic's overalls: twinA a ball, twinB an exclamation mark.
// They share the skeleton, arms, legs, eyes, teeth, torn hems, bib, braces and belt; all else is theirs. Numbers are written tight: the size budget counts them.
import { Vector3 } from 'three';
import { Sculpt } from './bosskit.js';
import { C, MARKS } from './bossacts.js';
import { clamp } from './util.js';
import { mats, paw, foot, SKIN, PALE, MUSCLE, BONE, CLOTH, DARK, GOO, PAINT, RUST, STEEL, GLASS, BRAIN, THREAD } from './bossforms.js';

const RUBBER = 13, HIDE = 14;
/** Their materials: overalls c, c2 and painted metal p, p2 of their own. */
const own = (c, c2, p, p2) => new Sculpt(mats({ [SKIN]: { c: 0x587850, c2: 0x88A860 }, [PALE]: { c: 0x93AD6A, c2: 0xB4C886 }, [CLOTH]: { c, c2 }, [PAINT]: { c: p, c2: p2 }, [STEEL]: { c: 0x9AA0AB, c2: 0x6A707B, m: .3 }, [BRAIN]: { c: 0xD87CA4, c2: 0xB45A88 } }, { c: 0x484C58, c2: 0x5C6070, f: 1 }, { c: 0xCBA45C, c2: 0xA07C40 }));

/** The sculpt with skeleton, arms and legs. C = [y, z] of torso, chest, head, jaw, core; L, R = the joints of each side: shoulder, elbow, wrist, hip, knee, ankle; r = radii: shoulder, upper arm, elbow, forearm, wrist, thigh, knee, ankle, (material of the right shin); P = the plates' joints. */
function frame(s, C, L, R, r, P) {
  ['torso', 'chest', 'head', 'jaw', 'core'].forEach((b, i) => s.bone(b, [null, 'torso', 'chest', 'head', 'chest'][i],0, ...C[i]));
  s.both((x, n) => {
    const [a, b, c, d, e, f] = (x > 0 ? L : R).map((p) => [p[0] * x, p[1], p[2]]);
    s.bone('arm' + n, 'chest', ...a).bone('delt' + n, 'chest', ...a, 'arm' + n).bone('fore' + n, 'arm' + n, ...b).bone('hand' + n, 'fore' + n, ...c);
    s.bone('leg' + n, null, ...d).bone('shin' + n, 'leg' + n, ...e).bone('foot' + n, 'shin' + n, ...f);
    s.on({ mat: SKIN, g: 0, k: .26, bone: 'delt' + n }).ell(...a, r[0], r[0] * .95, r[0]);
    s.on({ bone: 'arm' + n }).cone(...a, ...b, r[1], r[2]);
    s.on({ bone: 'fore' + n, k: .2, g: 4 }).cone(...b, ...c, r[3], r[4]);
    s.on({ mat: CLOTH, g: 0, bone: 'leg' + n, k: .26 }).cone(...d, ...e, r[5], r[6]);
    s.on({ bone: 'shin' + n, k: .14, mat: x > 0 ? CLOTH : r[8] }).cone(...e, ...f, r[6], r[7]).ell(...e, r[6], r[6] * 1.2, r[6] * 1.3);
    s.on({ mat: SKIN, g: 4, bone: 'foot' + n }).at(f[0] * 1.03,0, f[2] + .3, null, () => foot(s));
  });
  P.forEach((p, i) => s.bone('plate' + (i + 1), ...p));
}
/** An eye at (x, y, z): dark socket, glowing ball a × b turned by t, pupil r shifted by (u, v). */
const eye = (s, x, y, z, a, b, t, u, v, r) => s.on({ mat: DARK, k: .04 }).ell(x, y, z + .12, a * 1.2, b * 1.2,.22, { rot: [0,0, t] }).cut().ell(x, y, z, a * 1.7, b * 1.8,.3, { rot: [0,0, t], rag: .03 }).paint()
  .glow('eyes', x, y, z, a, b,.12, { rot: [0,0, t] }).cyl(x + u, y + v, z + .12, r, r,.03,8, { mat: THREAD, rot: [1.57,0,0] });
/** Teeth [x, y, z, width, height, tilt] as blocks. */
const teeth = (s, T) => { for (const [x, y, z, w, h, t] of T) s.plate(x, y, z, w, h,.12, { mat: BONE, bevel: .035, rot: [0, x * .6, t] }); };
/** n studs in a circle of radius R around the y axis: a tyre's tread, a cast pattern, wheel bolts. */
const studs = (s, n, R, y, r, h, k, o) => { for (let i = 0; i < n; i++) { const w = i / n * 6.283; s.cyl(Math.sin(w) * R, y, Math.cos(w) * R, r, r, h, k, { rot: [0, w + .785,0], ...o }); } };
/** A torn trouser hem of radius R. */
const hem = (s, b, x, y, z, R) => s.on({ bone: b, mat: CLOTH, g: 0, k: .04 }).ell(x, y, z, R,.16, R).fringe([[x + R * .8, y, z], [x, y, z + R * .8], [x - R * .8, y, z], [x, y, z - R * .8]],.36,8, { closed: true, mid: [x, z] });
/** The bib of the overalls, torn off its braces and hanging over the belt. */
const bib = (s, y, z) => s.on({ bone: 'torso', mat: CLOTH }).at(.03, y, z,[-.12,0,.05], () => s.plate(0,0,0,.92,.72,.09).plate(.02,.04,.06,.52,.4,.07).both((x) => s.cyl(.36 * x,-.24,.05,.08,.08,.06,6, { mat: STEEL, rot: [1.57,0,0] })).fringe([[-.42,-.3,0],[.42,-.3,0]],.26,5, { r: .12, out: .02 }));
/** A brace of the overalls along pts, its buckle at the torn end. */
const brace = (s, pts) => s.on({ bone: 'chest', mat: CLOTH }).strap(pts,.4,.09).strap(pts.slice(0,2),.5,.12, { mat: STEEL });
/** A bent band w wide in front with two sides u wide, turned by a: belt, bumper. */
const band = (s, w, h, d, u, a) => s.plate(0,0,0, w, h, d, { bevel: .07 }).both((x) => s.plate((w + u * Math.cos(a)) / 2 * x,0,-.22, u, h, d, { rot: [0, a * x,0], bevel: .07 }));

/** THE WIDE ONE: a belly with a grin on top. */
export function* twinA() {
  const s = own(0x44699A,0x6A8EC0,0xE0762A,0xC05E1E), J = [[1.6,4.15,-.05],[2.08,3.42,-.15],[1.92,2.6,.95],[.62,1.5,-.15],[.76,.95,.1],[.8,.42,-.1]];
  frame(s, [[1.7,-.1],[2,-.1],[4.85,.7],[4.95,1.15],[3.75,1.35]], J, J,[.58,.46,.4,.46,.3,.68,.56,.46, CLOTH], [['chest',0,4.6,.2], ['head',0,6,1.2], ['torso',0,2,1.4], ['armL',1.9,4.7,0]]);
  s.both((x, n) => {
    const b = x < 0 ? 1.12 : 1;                                     // the right arm (screen left) is the mutated one, the left hand wears a welder's glove
    s.on({ bone: 'fore' + n, mat: SKIN, g: 4, k: .12 }).ell(2.05 * x,3.05,.35,.48 * b,.56 * b,.68, { rot: [.6,0,0] });
    s.on({ bone: 'hand' + n, g: 3, mat: x < 0 ? SKIN : HIDE }).at(1.75 * x,2.15,1.42,[-.1,-.2 * x,-.32 * x], () => paw(s, x, b));
    hem(s, 'shin' + n,.8 * x,.66,-.05,.6);
  });
  s.cyl(1.97,2.94,.6,.72,.6,.56,10, { bone: 'foreL', mat: HIDE, rot: [-.9,0,-.1] });
  yield;
  // belly
  s.on({ bone: 'torso', mat: CLOTH, k: .3, g: 0 }).ell(0,1.6,-.1,1.1,.6,1);
  s.on({ bone: 'chest', mat: PALE }).ell(0,2.7,.2,2,1.6,1.7).ell(0,2.3,.7,1.5,1.1,1.4);
  s.on({ mat: SKIN, k: .35 }).ell(0,4,-.1,1.6,.8,1.1).cone(0,4.5,.1,0,5.1,.8,.7,.5);
  s.on({ mat: SKIN, k: .3 }).both((x) => s.ell(2.1 * x,3,0,.8,1.8,1.4, { rag: .3 }).paint());
  s.on({ mat: CLOTH, k: .04 }).ell(0,.7,0,3,.95,3, { rag: .1 }).paint().ell(0,2.1,-1.5,3,1.4,1.5, { rag: .1 }).paint();
  s.ell(0,3.75,1.85,.6,.6,.7, { mat: DARK, k: .1 }).cut().ell(0,3.7,1.4,.8,.85,.9, { mat: MUSCLE, rag: .2, k: .05 }).paint().ell(0,3.75,1.3,.6,.6,.7, { mat: DARK, rag: .05 }).paint();
  s.on({ bone: 'core' }).glow('core',0,3.75,1.32,.5,.52,.42);
  yield;
  // sewn up with tow rope, and bursting
  s.on({ bone: 'chest', mat: THREAD });
  for (const [a, b] of [[4.06,3.9],[3.7,3.88],[3.5,3.36]]) s.horn([[-.78, a,1.45,.06],[-.4, a * .7 + b * .3,1.8,.06],[.4, a * .3 + b * .7,1.8,.06],[.78, b,1.45,.06]], { root: 0 });
  s.stitch(0,3.05,2,0,1.9,2.2,4, { w: .42 });
  yield;
  s.on({ mat: CLOTH }).strap([[1.15,1.6,1.4],[1.3,2.7,1.6],[1.15,3.9,1.3],[1,4.7,.3],[.9,4.4,-1]],.42,.09);
  brace(s, [[-1.31,3,1.6],[-1.29,3.25,1.5],[-1.15,3.9,1.3],[-.95,4.5,.8]]);
  bib(s,1.15,1.75);
  yield;
  // head
  s.on({ bone: 'head', mat: SKIN, k: .16, g: 2 }).ell(0,5.48,.95,.78,.54,.74);
  s.on({ mat: PALE, k: .12 }).ell(0,5.17,1.55,.72,.24,.42).both((x) => s.ell(.66 * x,5.24,1.3,.35,.3,.4));
  s.on({ mat: SKIN, k: .07 }).cone(.16,5.88,1.62,.66,5.74,1.42,.14,.13).cone(-.16,5.76,1.66,-.62,5.68,1.44,.14,.13);
  s.ell(0,5.36,1.95,.18,.14,.16, { mat: PALE, k: .05 }).ell(0,4.86,1.35,.72,.16,.5, { mat: DARK, k: .04, rag: 0 }).paint();
  s.both((x) => s.ell(.84 * x,5.42,.85,.1,.22,.2, { rot: [0,.5 * x,-.3 * x], k: .05 }));
  eye(s,.32,5.56,1.64,.22,.2,0,.05,.05,.075); eye(s,-.3,5.53,1.66,.17,.14,0,.03,-.04,.062);
  teeth(s, [[-.19,4.86,1.92,.25,.32,.06],[.17,4.88,1.92,.22,.27,-.08],[-.56,4.98,1.7,.16,.2,.12]]);
  s.on({ bone: 'jaw', mat: SKIN, k: .12, g: 1 }).both((x) => s.cone(.8 * x,5.2,1.1,.54 * x,4.68,1.62,.17,.19).cone(.54 * x,4.68,1.62,0,4.53,1.82,.19,.2));
  s.ell(0,4.6,1.4,.64,.24,.5).ell(0,4.8,1.45,.6,.35,.5, { mat: DARK, k: .03 });   // a dark gullet, not a hollow: in a roar the tyre would show through
  s.on({ mat: BONE }).horn([[.56,4.7,1.7,.13],[.6,4.9,1.82,.11],[.58,5.12,1.78,.03]]).horn([[-.5,4.68,1.74,.13],[-.56,4.84,1.86,.11],[-.55,5,1.82,.04]]);
  s.horn([[.32,4.74,1.5,.17],[.35,4.77,1.95,.18],[.39,4.6,2.08,.17],[.42,4.46,2.06,.12],[.42,4.4,2.03,.02]], { mat: BRAIN, sides: 6, root: 0 });
  for (const x of [-.2,.02,.26]) s.horn([[x,5.9,.6,.06], [x * 2.6,6.6,.7,.01]], { bone: 'head', mat: THREAD, sides: 3 });   // his last three hairs
  yield;
  // tyre, welding mask, bumper, traffic cone
  s.on({ bone: 'plate1', mat: RUBBER }).at(0,4.76,.06,[.13,0,-.07], () => {
    s.ring(0,0,0,1.12,.37, { sides: 8, seg: 16, rot: [1.57,0,0] }).ring(0,.33,0,1.03,.07, { sides: 4, seg: 16, rot: [1.57,0,0], mat: BONE });
    studs(s,15,1.3,0,.3,.6,4);
  });
  s.on({ bone: 'plate2', mat: STEEL }).at(0,5.98,1.25,[-.85,0,.06], () => {
    s.plate(0,.1,0,.74,1.05,.12).both((x) => s.plate(.52 * x,.1,-.14,.46,.98,.12, { rot: [0,.7 * x,0] }).cyl(.74 * x,.05,-.5,.14,.14,.14,6, { mat: RUST, rot: [0,0,1.57] }));
    s.plate(0,.28,.07,.7,.42,.1, { mat: RUST }).plate(0,.28,.11,.54,.26,.08, { mat: GLASS });
  });
  s.on({ bone: 'plate3' }).at(0,1.66,2,[.1,0,.03], () => band(s,1.5,.32,.22,.75,.65).both((x) => s.plate(.5 * x,0,.12,.17,.5,.16, { mat: RUBBER })).plate(.1,-.2,.12,.6,.26,.05, { mat: BONE, rot: [0,0,-.2] }));
  s.on({ bone: 'plate4', mat: PAINT }).at(1.86,4.66,0,[0,0,-.55], () => s.cyl(0,.55,0,.07,.4,1.1,10).cyl(0,.6,0,.19,.29,.26,10, { mat: BONE }).plate(0,0,0,1,.12,1));
  yield;
  // boils, spurs, goo
  s.on({ bone: 'deltR', mat: SKIN, g: 0 }).boil(-1.75,4.6,.5,.22).boil(-2.1,4.4,.15,.17).on({ bone: 'foreR', g: 4 }).boil(-2.4,3.3,.7,.2).boil(-2.15,3.55,.75,.14);
  s.on({ bone: 'deltR', mat: BONE, g: 0 }).spike(-1.75,4.8,-.15,.8,.2).spike(-2.15,4.55,-.2,.55,.16);
  yield;
  s.on({ bone: 'chest', mat: GOO, g: 0 }).drip(-.35,3.18,1.9,.85,.08).on({ bone: 'jaw', g: 1 }).drip(-.25,4.62,2,.35,.05);
  return { sc: s, cells: { 0: .2,1: .1,2: .09,3: .13,4: .18 }, anim: air };
}

/** THE TALL ONE: all arms, jaw and spikes. */
export function* twinB() {
  const s = own(0xA5683E,0xC88C58,0xD9B84A,0xB08C34);
  const L = [[1.15,5.45,-.15],[1.6,3.85,-.45],[1.64,2,.45],[.36,3.1,-.25],[.52,1.8,.15],[.6,.45,-.25]], R = L.slice();
  R[1] = [1.64,3.85,-.5]; R[2] = [1.6,4,.8];
  frame(s, [[3.2,-.3],[4,-.25],[6.1,.6],[6.1,1],[4.4,.8]], L, R,[.43,.3,.23,.28,.25,.46,.31,.23, SKIN], [['foreL',1.7,2.9,.6], ['armR',-1.3,5.9,0], ['torso',0,3.2,.5], ['legR',-.55,1.8,.5]]);
  s.bone('club', 'handR',-1.6,4.2,1.1);
  s.on({ bone: 'handL', mat: SKIN, g: 3 }).at(1.65,1.58,.8, null, () => paw(s,1,.95));
  s.both((x, n) => {                                                // stringy muscles, sharp elbows
    s.on({ bone: 'arm' + n, g: 0, k: .08 }).cone(1.3 * x,5,.12,1.52 * x,4.3,-.05,.17,.14).cone(1.42 * x,5,-.42,1.65 * x,4.3,-.6,.17,.13);
    s.horn([[1.64 * x,4,-.55,.17],[1.72 * x,4,-.9,.12],[1.76 * x,4.2,-1.3,.02]], { mat: BONE, bone: 'fore' + n });
  });
  // hips, waist, chest, hump
  s.on({ bone: 'torso', mat: CLOTH, k: .25, g: 0 }).ell(0,3.1,-.25,.65,.45,.5);
  s.on({ mat: MUSCLE, k: .2 }).cone(0,3.2,-.3,0,4.1,-.3,.3,.4);
  s.on({ bone: 'chest', mat: SKIN, k: .3 }).ell(0,4.6,-.1,.85,1,.8).ell(0,5.55,-.65,1,.75,.9);
  s.on({ k: .25 }).cone(0,5.7,-.1,0,6.2,.65,.5,.4).ell(0,5.95,.8,.35,.4,.4, { mat: DARK }).paint();
  s.on({ k: .08 }).both((x) => s.cone(.15 * x,5.45,.5,1.05 * x,5.7,.05,.14,.12).ell(.45 * x,5.15,.52,.45,.26,.24, { mat: PALE, rot: [.2,.4 * x,.25 * x] }));
  s.ell(0,4.4,1.2,.5,.6,.7, { mat: DARK, k: .1 }).cut().ell(0,4.3,.75,.85,1,.75, { mat: MUSCLE, rag: .2, k: .05 }).paint().ell(0,4.4,.75,.5,.6,.6, { mat: DARK, rag: .05 }).paint();
  for (let i = 0; i < 4; i++) s.both((x) => { const y = 4.98 - i * .31, l = [.42,.34,.44,.68][i] + x * .05; s.horn([[.74 * x, y + .14,-.2,.1],[.96 * x, y + .04,.4,.11],[.76 * x, y - .08,.86,.09], [l * x, y - .18,1.08,.03]], { mat: BONE }); });
  s.on({ bone: 'core' }).glow('core',0,4.4,.75,.42,.5,.4);
  yield;
  bib(s,2.75,.42);
  hem(s, 'shinL',.58,.8,-.14,.37); hem(s, 'legR',-.47,2.15,.04,.46);
  s.on({ g: 9 }).ell(0,5.35,-.3,1.02,.86,1.15);              // a smooth body for the brace to lie on (group 9 is never built)
  brace(s, [[.62,5.06,.75],[.63,5.24,.7],[.66,5.6,.6],[.66,6.2,-.3],[.6,6,-1]]);
  yield;
  // head
  s.on({ bone: 'head', mat: SKIN, k: .14, g: 2 }).ell(0,6.62,.85,.54,.5,.74).cone(0,6.4,1.2,0,6.2,1.62,.4,.27, { mat: PALE }).ell(0,6.08,1.66,.32,.12,.26, { mat: PALE, k: .05 });
  s.both((x) => s.cone(.56 * x,6.42,1,.3 * x,6.28,1.62,.13,.11, { mat: PALE, k: .06 }).cone(.62 * x,6.88,1.2,.08 * x,6.54,1.75,.15,.17, { k: .06 }).cone(.5 * x,6.5,.8,1.04 * x,6.8,.45,.16,.03, { k: .06 }));
  s.cone(0,6.46,1.75,0,6.18,2.2,.1,.1, { k: .05 });
  s.both((x) => eye(s,.27 * x,6.46,1.57,.19,.08,.42 * x,-.04 * x,-.01,.05));
  teeth(s, [[-.2,5.95,1.8,.13,.22,0],[0,5.93,1.88,.15,.17,0],[.2,5.95,1.8,.13,.2,0]]);
  s.on({ bone: 'jaw', mat: SKIN, k: .12, g: 1 }).both((x) => s.cone(.46 * x,6.25,.85,.3 * x,5.6,1.95,.17,.17)).ell(0,5.5,2.1,.36,.2,.26, { mat: PALE }).ell(0,5.6,1.6,.34,.16,.5);
  s.ell(0,5.78,1.75,.27,.16,.5, { mat: DARK, k: .05 }).cut().ell(0,5.73,1.7,.28,.16,.45, { mat: DARK, k: .04, rag: .02 }).paint();
  s.on({ mat: BONE }).horn([[.3,5.6,2.12,.1],[.36,5.88,2.24,.085],[.34,6.2,2.16,.015]]).horn([[-.29,5.6,2.12,.1],[-.34,5.78,2.24,.085],[-.33,6,2.18,.015]]);
  teeth(s, [[-.12,5.74,2.26,.13,.2,.1],[.04,5.76,2.28,.12,.26,-.05],[.18,5.73,2.24,.12,.18,.1]]);
  [[6.95,1.3,.65],[7.05,.95,.95],[7.05,.55,1.12],[6.9,.15,1],[6.25,-.5,1.25],[6.1,-1.05,1.1],[5.5,-1.45,.9]].forEach(([y, z, l], i) => {   // the crest
    const b = (i % 2 ? -.18 : .18) * l;
    s.horn([[0, y - .2, z,.24], [b * .4, y + l * .5, z - l * .2,.17], [b, y + l, z - l * .5,.02]], { bone: i < 4 ? 'head' : 'chest', mat: BONE });
  });
  yield;
  // manhole cover, shoulder plates, belt with a wrench, headlight on the knee
  s.on({ bone: 'plate1', mat: RUBBER }).at(1.7,2.85,.52,[1.4,0,-.1], () => {
    s.cyl(0,0,0,.78,.78,.14,16).on({ mat: STEEL }).ring(0,.07,0,.73,.07, { sides: 4, seg: 16, rot: [1.57,0,0] });
    studs(s,11,.5,.07,.1,.08,4); studs(s,5,.22,.07,.1,.08,4);
  });
  s.on({ bone: 'plate2', mat: PAINT }).at(-1.05,5.95,.12,[.35,-.3,.3], () => { for (let i = 0; i < 3; i++) s.plate(-.4 * i,-.13 * i * i,0,.62,.1,1.1, { rot: [0,0, i * .4], mat: i & 1 ? STEEL : PAINT }); });
  s.on({ bone: 'plate3', mat: HIDE }).at(0,3.3,.3, null, () => band(s,1,.26,.16,.5,1.1).on({ mat: STEEL }).plate(.05,0,.1,.4,.38,.1).plate(-.62,-.4,.05,.13,.75,.07).both((x) => s.plate(-.62 + .1 * x,-.85,.05,.1,.26,.08, { rot: [0,0,.3 * x] })));
  s.on({ bone: 'plate4' }).cyl(-.54,1.75,.54,.34,.3,.2,12, { rot: [1.57,0,0] }).glow('eyes',-.54,1.75,.62,.25,.25,.1);
  yield;
  // the club: a car axle with its hub
  s.at(-1.6,4.2,1.1,[.28,0,.11], () => {
    s.on({ bone: 'handR', mat: SKIN, g: 3, k: .1 }).box(0,0,-.1,.32,.4,.3,.2);
    for (let i = 0; i < 4; i++) s.cone(-.3,.33 - i * .22,.12,.28,.33 - i * .22,.24,.15,.13);
    s.cone(.34,.2,0,.12,.45,.24,.15,.12);
    s.on({ bone: 'club', mat: RUST }).cyl(0,.65,.05,.11,.13,3.1,8).cyl(0,2.05,.05,.34,.26,.4,10).cyl(0,2.3,.05,.62,.62,.15,16, { mat: STEEL }).cyl(0,2.45,.05,.2,.26,.2,10).cyl(0,-.75,.05,.2,.2,.14,8, { mat: STEEL });
    studs(s,5,.42,2.45,.08,.26,6);
  });
  yield;
  s.on({ bone: 'armL', mat: MUSCLE, g: 0, k: .1 }).ell(1.4,4.85,.2,.4,.5,.4, { rag: .2 }).paint().ell(-1.3,5.6,.2,.4,.5,.4, { rag: .2 }).paint().ell(1.7,3,.4,.3,.4,.3, { g: 4, rag: .1 }).paint().on({ mat: GOO }).drip(1.4,4.85,.6,.6,.075).on({ bone: 'jaw', g: 1 }).drip(-.2,5.55,2.4,.4,.05);
  return { sc: s, cells: { 0: .18,1: .085,2: .085,3: .125,4: .15 }, anim: whirl };
}

export const FORMS = { twinA, twinB };

const _v = new Vector3(), AIR = { size: .9, life: .7, spread: .6, vx: 0, vy: .5, vz: 6, colorIdx: 9 };
/** The round one: his head swells with his belly, not as much; when the air is out he is a skin as flat as the road (o1). */
function air(by, a, p) {
  const f = p[C.o1], k = 1 + p[C.belly], T = by.torso;
  if (!a.loose) { if (k > 1) by.head.scale.multiplyScalar(k ** .9); return; }
  T.scale.set(k * (1 + .5 * f), k * (1 + .5 * f), k * (1 - .85 * f)); T.position.y += (.2 - T.position.y) * f;
}
/** The tall one's axle follows a blow, tilts by o3, and circles over his head while only that arm is up (o1). When he is gone o3 is how high above the road his manhole cover is. */
function whirl(by, a, p) {
  if (a.loose) { by.plate1.position.y += p[C.o3]; return; }
  const k = clamp(p[C.o1] * (1.4 * (p[C.armR] - p[C.armL]) - .8), 0, 1), x = 2.6 * a.raise + 1.6 * Math.max(0, Math.sin(6.28 * a.raise)) + p[C.o3];
  by.foreR.rotation.x += k; by.club.rotation.set(x + (1.32 * p[C.armR] - 1.2 - x) * k, k && 14 * a.t, 1.57 * k);
}
/** What both of them do. */
const marks = {
  /** The ball he is meets the road where his middle is drawn: a bounce, r wide, or (0) only dust. */
  bump(fx, g, u, r) { const p = u.show.p, z = g.z + p[C.hub] * Math.sin(p[C.tip]); fx.emit('dust', g.x, .1, z, 6); if (r) { fx.shock(g.x, z, r); fx.addTrauma(r * .07); } },
  say(fx, g, u, name, pitch) { fx.sound(name, g.x, g.z, 1, pitch); },
  drum(fx, g, u) { fx.sound('landing', g.x, g.z, .35); MARKS.spew(fx, g, u, 1); },
  clack(fx, g, u, r) { fx.sound('hold_stagger', g.x, g.z, .7, 1.7 - r * .3); fx.shock(g.x, g.z, r); },
  /** He dies m metres beside the middle of the road: on his side, or where the squad is not. */
  aside(fx, g, u, m) { u.show.aside = m * u.show.side - u.x; },
  /** The air comes out of his mouth, toward us. */
  jet(fx, g, u, n) { const m = u.rig.sculpt.mouth(_v); fx.emit('smoke', m.x, m.y, m.z, 2, AIR); fx.goo(m.x, m.y, m.z, n, 7, 0, .6); },
  /** The end: a big bang only if the fight is over. */
  gone(fx, g, u, r, b, sys) { MARKS[sys._dead ? 'burst' : 'behead'](fx, g, u, undefined, b, sys); fx.shock(g.x, g.z, r); fx.goo(g.x, 1, g.z, 16, 7); fx.splat(g.x, g.z + 1, 2); },
};
/** He rages also when his brother is dead or as good as. */
const when = (u, sys) => { const o = sys._units[1 - u.idx]; return u.phaseIdx > 1 || o.state > 1 || o.phaseIdx > 1; };
/** In his rage his arms are free for his fury. */
const rage = { arms: '', out: '', bend: '' };

export const ACTS = {
  twinA: {
    marks, when,
    /** Drums on his belly. */
    fury: 'armL .35 0 1.57 armR .35 0 1.57 outL .1 0 1.57 outL .6 13 -1.57 outR .1 0 1.57 outR .6 13 1.57 crane .07 13 0 belly .03 26 0 lean -.12 0 1.57', furyMarks: [[.4833, 'drum']],
    /** Rolls out of the haze like a ball, bounces once, sits; his brother jumps off his head; they look at each other. The camera is his. */
    enter: {
      roarAt: 1.5, hub: '0 2.9', cam: '0 0 .5 1 1.8 1 2.4 0', cx: '.5 -.5 1.1 .3 1.8 .4 2.4 0', ch: '0 18 .5 15.5 .82 16.4 1.04 15.4 1.4 13.4 1.75 11.8 2.4 15.6', cl: '0 5 .5 3.4 .82 4.1 1.04 3.9 1.4 2.8 2.4 3',
      x: '0 2.7 .48 2.4 .74 1.5 1.85 1.5 2.36 0', z: '-.3 -30.4 .74 5.6d', feet: '-.3 -29.4 .74 6.6d 1.42 6.6 1.54 5.6', lift: '.6 1.1 .74 .12a 1.42 .12 1.48 .4 1.54 0a',
      tip: '-.3 -44 .74 0d', y: '.48 -.7 .6 1.3d .74 0a',
      down: '1.4 .9 1.46 1 1.56 -.05d 1.75 .15 2.4 0', squash: '.47 0 .52 .16 .6 -.1 .73 -.08 .79 .28d .85 .04 .9 .24d 1.02 -.12 1.12 .08 1.32 0 1.44 .1 1.54 -.06 1.74 0',
      lean: '.6 .3 .74 -.15 .8 .16 .86 -.05 1.4 .1 1.5 -.2 1.6 .28o 2.4 0', chest: '.6 .35 .76 -.1 .81 .12 .87 0 1.5 -.25 1.6 .1o 2.4 0',
      arms: '.5 .5 .6 1.2 .74 1.4 .8 1.9d .95 .4 1.4 .2 1.5 -.3 1.6 .5o 1.9 .4 2.4 0', armL: '.5 .5 .6 1.2 .74 1.4 .8 1.9d .95 .4 1.4 .2 1.5 -.3 1.6 -.4o 1.9 -.3 2.4 0', out: '.5 -.7 .6 .2 .74 .3 .82 .9d .95 .3 1.5 .2 1.6 .8o 1.9 .7 2.4 0', bend: '.5 1 .8 .3 1 .8 1.4 .8 1.5 .4 2.4 0',
      nod: '.6 1 .76 -.3 .82 .4 .92 .3 1.04 -.25 1.4 -.3 1.53 .25 1.6 -.35o 1.9 -.2 2.4 0', sunk: '.6 .5 .74 0 .86 .1 .91 .8d 1.02 -.1 1.12 0', neck: '.6 -.2 .74 0 1.5 -.1 1.6 .4o 1.85 .3 2.1 0', tilt: '.82 0 .9 .2 1 -.2 1.22 .22 1.4 .22 1.46 0',
      look: '1.02 0 1.14 .66o 1.4 .66 1.47 0', twist: '1.02 0 1.16 .12 1.4 .12 1.47 0', jaw: '0 .1 .74 0 .8 .5d .9 0 1.46 .05 1.52 .3 1.6 1.15d 1.88 1 2 .1 2.4 0', shake: '1.54 0 1.6 1 1.85 .8 2 0',
      eyes: '1.46 0 1.56 1.6 2 0a', core: '0 0 1.5 .8 1.6 0', gait: '1.85 0 1.92 1', home: '1.82 0 2.36 1',
      marks: [[.14, 'bump', 0], [.24, 'bump', 0], [.32, 'bump', 0], [.4, 'bump', 0], [.48, 'bump', 2], [.74, 'bump', 3.4], [.88, 'say', 'bonk', .7], [1.52, 'roar'], [1.6, 'spew', 2], [1.74, 'spew', 1]],
    },
    rage: { ...rage, lift: '' },
    /** Swells to a balloon, whizzes off with his mouth open, and is an empty skin on the road. */
    die: {
      keep: 'torso', hub: '0 2.9', x: '.06 0 .6 1', stray: '.74 0 .92 1.6d 1.1 -2.8 1.28 1.8 1.46 -1.4 1.64 1.6 1.88 2', z: '.12 0 .62 -3.6 .74 -3.6 .92 -7 1.28 -12 1.88 -12.5',
      y: '.12 0 .24 .1o .32 .1 .44 .2o .52 .2 .62 .35o .74 .3 .9 .8d 1.1 .2 1.28 1.8 1.46 .6 1.64 2.4d 1.74 2.4 1.88 -2.5a',
      tip: '.6 0 .72 -.2 .9 1.1d 1.64 1.25 1.74 1 1.88 1.57a', turn: '1.1 0 1.46 6.28', offL: '0 0 .6 .5 .8 .1', offR: '0 0 .6 -.5 .8 -.1', feet: '', lift: '', down: '0 0 .06 .3d .2 0', roll: '.74 0 .92 -.5 1.1 .5 1.28 -.5 1.46 .5 1.64 0',
      belly: '0 0 .06 -.08d .12 0 .24 .12o .32 .11 .44 .24o .52 .23 .62 .36o .74 .34 1.64 -.3', puff: '.12 0 .24 .1o .32 .1 .44 .16o .52 .16 .62 .26o .74 .24 1.64 -.28', sunk: '.12 0 .62 .25 .92 0',
      lean: '0 0 .06 .3d .2 -.05 1.88 0', chest: '0 0 .06 .25d .2 0', neck: '0 0 .62 -.2 .8 .4 1.6 0', arms: '0 0 .06 .6d .24 .2 .62 .1 .74 .3 .92 -.5 1.1 .8 1.28 -.5 1.46 .8 1.74 .2 1.88 2.6a', out: '0 0 .24 .7o .44 1o .62 1.45o 1.74 1 1.88 .9', bend: '0 0 .06 .8 .24 0 1.74 .4 1.88 0',
      nod: '0 0 .06 .4d .24 -.1 .5 0 .66 .35 .74 0 .9 -1 1.74 -1 1.88 -.2', tilt: '.74 0 1.6 .3 1.88 .1', jaw: '0 0 .06 .9d .16 .1 .24 0 .72 0 .78 1.2d 1.6 1.1 1.74 .4 1.88 .9 2 0a 2.4 .15 2.5 .5 2.7 .1', shake: '0 0 .06 .6 .2 0 .5 .2 .72 2 .78 1.2 1.6 1.4 1.7 0',
      core: '0 0 .06 .5 .74 1 1 -.4 1.88 -1', glow: '0 0 .72 .3 .8 0', eyes: '0 0 .06 1 .6 1.5 2.4 .5 2.48 -.5h 2.54 .3h 2.72 -1h',
      o1: '1.88 0 2 1a 2.2 1 2.36 .7 2.55 1', hk: '1.88 1 2.02 0d', hy: '1.88 0 2 .8d 2.12 0a', hx: '', hz: '1.88 0 2.1 1.4', htip: '', hroll: '',
      marks: [[.02, 'aside', .9], [.04, 'spew', 2], [.74, 'say', 'pfft'], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => [.77 + .1 * i, 'jet', 3 - (i >> 2)]), [1.88, 'gone', 3], [2.12, 'bonk', .7]],
    },
  },
  twinB: {
    marks, when,
    /** Whirls his axle over his head, in a crouch: else it goes behind the HP bar. */
    fury: 'armR 2.45 0 1.57 outL .7 0 1.57 o1 1 0 1.57 down .6 0 1.57 lean .1 9 0 roll .1 9 1.57 jaw .3 0 1.57',
    /** Jumps over his brother, one foot on his head, and lands on his fingers before him; looks down at him; roars a little after him. */
    enter: {
      x: '.45 -2.4 .84 -3.7 .9 -3.6 1.04 -1.75 1.3 -1.4 1.85 -1.5 2.36 0', z: '0 -70 .5 -12 .84 6.6 .9 6.7 1.04 7.1 1.85 7', feet: '0 -70 .5 -12 .84 6.6 .9 6.7 1.04 7.1 1.85 7', footL: '0 -70 .5 -12 .84 7.2 .9 7.4 1.04 7.1 1.85 7',
      y: '.5 0 .82 4.3d .9 3.6 .97 4.1d 1.05 0a', liftL: '.45 0 .6 1.4 .78 1.3 .9 .5 .97 .9 1.05 0a', liftR: '.45 0 .6 1 .82 0 .9 0 .97 1 1.05 0a', offL: '.9 0 1.05 .5 1.3 .2 2.4 0', offR: '.9 0 1.05 -.5 1.3 -.2 2.4 0',
      down: '.44 .7 .54 0 .76 .2 .9 1.5d .97 .2 1.1 1.7d 1.16 1.6 1.28 .1 1.5 .15 1.58 1.2 1.9 1 2.2 0', squash: '1.03 0 1.09 .1d 1.18 -.03 1.26 0', lean: '.45 .5 .6 .1 .84 -.1 1.07 .8 1.16 .7 1.28 .05 1.58 .1 1.68 .5o 1.92 .4 2.3 0', chest: '.9 .1 1.07 .35 1.16 .3 1.28 .1 1.57 -.1 1.68 .2o 2.3 0',
      crane: '1.12 0 1.28 .06 1.58 0', armL: '.5 -.8 .7 1.6 .9 1.8 1.16 1.4 1.28 .2 1.57 -.3 1.7 1o 1.92 .9 2.4 0', armR: '.5 .8 .7 2.4 .9 2.5 1.05 1.5 1.16 1.4 1.28 -.4 1.85 -.4 2.4 0', outL: '.5 .3 .7 .9 .9 .9 1.05 .3 1.28 .1 1.57 .2 1.7 .9o 1.92 .8 2.4 0', outR: '.5 .3 .7 .9 .9 .9 1.05 .3 1.28 .2 1.9 .2 2.4 0', bend: '.7 .3 1.05 .1 1.16 .3 1.28 .2 1.6 .3 2.4 0',
      o3: '.95 0 1.05 1.3 1.18 1.4 1.222 .4 1.266 2.35 1.85 2.4 2.3 0',
      nod: '.84 .5 .95 .2 1.07 -.8 1.14 -.9 1.26 .5 1.5 .55 1.7 -.55o 1.92 -.3 2.4 0', look: '1.12 0 1.25 -.95o 1.5 -.95 1.58 0', twist: '1.12 0 1.26 -.4 1.5 -.4 1.58 0', neck: '1.57 -.1 1.69 .5o 1.92 .4 2.1 0',
      jaw: '.9 .5 1.05 .1 1.2 0 1.57 .1 1.69 .95d 1.96 .8 2.08 .1 2.4 0', shake: '1.64 0 1.7 1 1.92 .8 2.06 0', eyes: '1.57 0 1.68 1.4 2.05 0a', gait: '.5 1 .54 0 1.85 0 1.92 1', home: '1.82 0 2.36 1',
      marks: [[1.05, 'pound', 3], [1.05, 'say', 'hold_stagger', 1.2], [1.68, 'roar'], [1.68, 'say', 'roar'], [1.76, 'spew', 2]],
    },
    calm: { x: '0 -.9 1.85 -.9 2.36 0', y: '.5 0 .8 .9 1.05 0a' },   // beside his brother: over him he would be out of the picture
    rage: { ...rage, down: '' },
    /** The last hits knock him off his feet, one hop back in his own column (stray); he folds up like a deck chair, from the knees; his manhole cover rolls after his head and lands on it like a hat. */
    die: {
      keep: 'plate1', x: '.05 0 .34 1', stray: '.05 0 .34 .4', z: '.05 0 .34 -4.6 .36 -4.8a .54 -4.8 .6 -6a', feet: '.05 0 .2 -1.6 .34 -4.6 .36 -6.1a', y: '.05 0 .19 .8d .34 0a', lift: '.3 0 .36 .15a', down: '0 0 .05 .3d .12 -.05o .3 -.05 .36 1.4a .4 1.32 .54 1.32 .6 2.4a .64 2.34', turn: '.06 0 .32 -1.1',
      lean: '0 0 .05 .3d .16 -.35 .34 -.1 .78 -.1 .84 1.4a .88 1.34', chest: '0 0 .05 .2d .12 -.06o .84 .3', arms: '0 0 .05 .6d .2 1.3 .36 0a .54 0 .6 .8a', out: '0 0 .05 .4d .2 .5 .36 .5d .5 .1 .6 .6d .7 .1 .84 .5a', bend: '0 0 .12 -.35o .7 -.3 .84 .4',
      squash: '.84 0 .88 .3 .94 .2', nod: '0 0 .05 .4d .12 -.1o .36 .3a .44 0 .6 .3a .66 0 .78 0 .84 -1.2a', neck: '0 0 .12 -.2', sunk: '.7 0 .86 .5', jaw: '0 0 .05 .8d .12 0a .36 .5d .42 0a .6 .5d .66 0a .84 .6d 1.1 0 1.3 .8 1.9 .1 2.3 .8d 2.48 .7 2.54 0a', shake: '0 0 .06 .6 .12 0 .9 0 1.12 1.2',
      belly: '', puff: '', core: '.9 0 1.14 1a', glow: '.9 0 1.14 .7a 1.17 0h', eyes: '0 0 .12 1.2 .96 -.9h 1 1h 1.06 -.9h 1.1 1h 1.7 .6 2.4 1.2 2.66 -1h', roll: '', tilt: '',
      hk: '1.16 1 1.8 0', hy: '1.16 0 1.46 1.8d 1.8 0a 1.94 .8d 2.06 0a', hz: '1.16 0 1.8 -1.2 2.1 -.6d', hx: '1.16 0 1.8 .96 2.1 1d', htip: '1.16 0 1.8 6.28 2.52 6.28 2.58 6.5d 2.72 6.28', hroll: '',
      ky: '1.16 0 1.24 .8d 1.44 -1a', kx: '1.3 0 1.9 .4 2.25 .9 2.5 1', kz: '1.16 0 1.44 .5 1.9 -4 2.25 -.6a', o3: '.26 0 .32 -1.6 .36 0 2.25 0 2.38 2.6d 2.52 1.7a', kroll: '1.16 0 1.8 5d 2.25 2.5a', kturn: '2.25 0 2.8 6.28d', ktip: '2.25 0 2.45 -1.57',
      marks: [[.06, 'bump', 0], [.36, 'clack', 1], [.6, 'clack', 1.4], [.84, 'clack', 1.8], [1.16, 'gone', 2], [1.8, 'bonk', .9], [2.06, 'bonk', .6], [2.52, 'say', 'hold_stagger', 1.4], [2.52, 'bonk', .7]],
    },
  },
};
