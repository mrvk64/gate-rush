// js/form_prime.js — GATE RUSH: COLOSSUS PRIME (levels 20, 30), the king of the dead (1.8.0), sculpted with bosskit.js.
import { IcosahedronGeometry, Quaternion, SphereGeometry, Vector3 } from 'three';
import { C } from './bossacts.js';
import { Sculpt, tube } from './bosskit.js';
import { mats, foot, SKIN, PALE, MUSCLE, BONE, DARK, GOO, STEEL } from './bossforms.js';

const CAPE = 13, GOLD = 14, SHARD = 15, EMBER = 16;
const rnd = (i) => Math.abs(Math.sin(i * 78.3) * 9 % 1);

/** A flat blade of glass or metal standing on the origin, half width w, length h. */
const blade = (w, h) => tube([[0, -0.2, 0, w], [0, h * 0.7, 0, w], [0.1, h, 0, 0.01]], 4).scale(1, 1, 0.4);

/** A crack full of light: n steps over the skin from (x, y, z), a = its angle from straight up (seen from the front), w thick at its root, white-hot inside; a long one forks. */
function crack(s, x, y, z, a, n, w) {
  const P = [], H = [];
  for (let i = 0; i <= n; i++) {
    const [p, q, o, u, v, k] = s.snap(x, y, z), r = w * (1 - i / n) + 0.01, t = a + rnd(i + x) * 2 - 1;
    P.push([p, q, o, r]); H.push([p + u * r * 0.7, q + v * r * 0.7, o + k * r * 0.7, r * 0.4]);
    s.ell(p, q, o, 0.2, 0.2, 0.2, { mat: EMBER, k: 0.2 }).paint();
    if (i === 2 && n > 4) crack(s, x, y, z, a - 1.2, 3, w * 0.7);
    x = p + Math.sin(t) * 0.27; y = q + Math.cos(t) * 0.27; z = o;
  }
  s.glow('sacs', 0, 0, 0, 1, 1, 1, { g: tube(P, 3) }).glow('eyes', 0, 0, 0, 1, 1, 1, { g: tube(H, 3) });
}

/** COLOSSUS PRIME: burnt black, cracked, violet light inside; a crown, a cape and a street lamp for a mace. */
export function* prime() {
  const s = new Sculpt(mats({ [SKIN]: { c: 0x575870, c2: 0x767796, edge: 2 }, [PALE]: { c: 0x80809C, c2: 0xA2A3BE }, [BONE]: { c: 0xFFFAE6, g: 0.1 }, [STEEL]: { c: 0xE4E6EE, m: 0 } },
    { c: 0x763D84 }, { c: 0xFFE080, c2: 0xD0A040, r: 0.4, g: 0.1, f: 1 }, { c: 0xA893DA, r: 0.1, g: 0.15, f: 1 }, { c: 0x5E3A8C, g: 0.25, edge: 0 }));
  s.bone('torso', null, 0, 2.9, -0.3).bone('chest', 'torso', 0, 3.9, -0.15).bone('head', 'chest', 0, 5.9, 0.7).bone('jaw', 'head', 0, 5.9, 1).bone('core', 'chest', 0, 4, 1).bone('cape', 'chest', 0, 6, -1.1).bone('plate3', 'chest', 1, 5.3, 1.2).bone('plate4', 'head', 0.6, 7, 0.9).bone('crown', 'head', 0, 7, 0.9);

  // ---- hips, belly, chest, neck
  s.ell(0, 2.8, -0.3, 1.05, 0.6, 0.85).ell(0, 3.37, 0.05, 1, 0.82, 0.85, { mat: PALE });
  s.both((x) => s.cone(0.7 * x, 3.2, -0.13, 1.2 * x, 4.4, -0.05, 0.5, 0.64));
  s.on({ bone: 'chest', k: 0.4 }).ell(0, 4.7, 0.05, 1.65, 1.15, 1.1).ell(0, 5.4, -0.34, 1.9, 0.84, 1).cone(0, 5.4, 0.05, 0, 6, 0.6, 0.8, 0.6);
  s.both((x) => {
    s.cone(1.7 * x, 5.9, -0.1, 0.47 * x, 6.1, 0.1, 0.5, 0.46).cone(1.7 * x, 5, -0.41, 0.95 * x, 3.44, -0.35, 0.6, 0.33, { k: 0.14 });
    s.ell(0.9 * x, 5.1, 0.82, 0.9, 0.5, 0.46, { mat: PALE, k: 0.1, rot: [0.2, 0.39 * x, 0.25 * x] });
    s.cone(1.5 * x, 5.9, 0.5, 0, 6.2, -0.9, 0.3, 0.32, { mat: CAPE, k: 0.05 });                        // the cape's rolled collar
  });
  // the crystal heart in its hole, behind a cage of ribs
  s.on({ mat: DARK, k: 0.1 }).ell(0, 4, 1.4, 0.74, 0.78, 0.85).cut().on({ k: 0.05 }).ell(0, 4, 1.1, 0.96, 1, 0.8, { mat: MUSCLE, rag: 0.2 }).paint().ell(0, 4, 0.95, 0.76, 0.8, 0.62).paint();
  s.on({ bone: 'core' }).glow('core', 0, 4, 1, 0.6, 0.64, 0.5, { g: new IcosahedronGeometry(1) }).glow('eyes', 0, 4, 1.45, 0.25, 0.3, 0.2, { g: new IcosahedronGeometry(1) });
  s.on({ bone: 'chest', mat: BONE });
  for (let i = 0; i < 3; i++) s.both((x) => { const y = 4.8 - i * 0.45; s.horn([[1.1 * x, y, 0.8, 0.16], [x, y - 0.1, 1.4, 0.15], [0.7 * x, y - 0.3, 1.7, 0.12], [0.3 * x + 0.1, y - 0.5, 1.7, 0.03]]); });

  yield;
  // ---- arms with torn shackles, the left one swollen; on the shoulders domes, burst by shards of glass and bone
  s.both((x, n) => {
    const b = x > 0 ? 1.1 : 0.95, k = x > 0 ? 1 : 2;
    s.bone('arm' + n, 'chest', 2.1 * x, 5.4, 0).bone('delt' + n, 'chest', 2.1 * x, 5.4, 0, 'arm' + n).bone('fore' + n, 'arm' + n, 3 * x, 4.2, -0.25).bone('hand' + n, 'fore' + n, 3.2 * x, 3.5, 0.7).bone('plate' + k, 'delt' + n, 2.4 * x, 6, 0).bone('chain' + k, 'fore' + n, 3.3 * x, 3.4, 0.2);
    s.on({ bone: 'delt' + n, mat: SKIN, k: 0.24 }).ell(2.2 * x, 5.4, 0, 0.95 * b, 0.9 * b, 0.95 * b);
    s.on({ bone: 'arm' + n }).cone(2.4 * x, 5, 0, 3 * x, 4.2, -0.25, 0.64 * b, 0.5 * b).ell(2.5 * x, 4.6, 0.4, 0.4 * b, 0.6, 0.4 * b, { k: 0.1, rot: [0, 0, 0.45 * x] });
    s.on({ bone: 'fore' + n }).cone(3 * x, 4.2, -0.25, 3.2 * x, 3.5, 0.72, 0.64 * b, 0.45 * b).cyl(3.14 * x, 3.6, 0.5, 0.67 * b, 0.7 * b, 0.35, 9, { mat: STEEL, rot: [0.95, 0, 0.2 * x] });
    s.on({ bone: 'chain' + k, mat: STEEL });
    for (let i = 0; i < 4; i++) s.ring(3.3 * x, 3.1 - i * 0.26, 0.2, 0.17, 0.06, { sides: 4, seg: 7, rot: [0, i % 2 * 1.45, 0] });
    s.on({ bone: 'plate' + k, mat: GOLD }).at(2.3 * x, 5.45, 0, [0.1, 0, -0.55 * x], () => {
      s.piece(new SphereGeometry(1.25, 9, 4, 1.86, 5.7, 0, 1.6), 0, 0, 0).cyl(0, 0, 0, 1.3, 1.36, 0.2, 9);   // split open in front
      for (let i = 0; i < 5; i++) { const a = i * 0.3 - 0.7; s.piece(blade(0.22, 1.4 + 0.7 * rnd(i + 5 * x)), 0.5 * a * x, 0.4, 0.3 * (i % 2), { mat: x > 0 || i % 2 ? SHARD : BONE, rot: [0.3 * (i % 2), 0, -a * x] }); }
    });
  });

  yield;
  // the open hand: palm up, he wants tribute
  s.on({ bone: 'handL', g: 3, mat: SKIN, k: 0.06 }).at(3.1, 3.4, 1.25, [-0.25, 0.1, 0.1], () => {
    s.cone(0, -0.1, -0.6, 0, -0.1, 0.1, 0.4, 0.45);
    for (let i = 0; i < 5; i++) {
      const u = (i - 1.5) * 0.4, z = i > 3 ? 0.1 : 0.8;
      s.cone(u * 0.7, -0.1, z - 0.4, u, -0.1, z, 0.2, 0.17).cone(u, -0.1, z, u, 0.31, z + 0.2, 0.18, 0.17).horn([[u, 0.2, z + 0.2, 0.1], [u, 0.61, z + 0.2, 0.09], [u, 0.95, z, 0.01]], { mat: BONE });
    }
  });
  // the fist around the lamp post
  s.on({ bone: 'handR' }).cone(-3.2, 3.6, 0.6, -3.5, 3.7, 1, 0.4, 0.45);
  for (let i = 0; i < 4; i++) s.cone(-3.9, 4.1 - i * 0.27, 1.1, -3.2, 4.1 - i * 0.27, 1.5, 0.2, 0.18);

  yield;
  // ---- legs: greaves, a skirt of rags, a belt
  s.both((x, n) => {
    const f = 0.25 * x;                                                       // his left foot forward
    s.bone('leg' + n, null, 0.9 * x, 2.9, -0.3).bone('shin' + n, 'leg' + n, 1.2 * x, 1.65, 0.2 + f);
    s.on({ bone: 'leg' + n, k: 0.26, g: 0 }).cone(0.85 * x, 2.7, -0.25, 1.2 * x, 1.65, 0.2 + f, 0.75, 0.5);
    s.on({ bone: 'shin' + n, k: 0.14 }).cone(1.3 * x, 1.65, 0.2 + f, 1.4 * x, 0.5, f - 0.1, 0.5, 0.35).cyl(1.3 * x, 1.2, 0.1 + f, 0.66, 0.5, 0.75, 8, { mat: GOLD, rot: [0.2, 0.3, 0] }).at(1.4 * x, 0, 0.2 + f, null, () => foot(s));
  });
  s.on({ bone: 'torso', mat: CAPE }).fringe([[1.2, 2.8, 0.1], [0, 2.8, 0.75], [-1.2, 2.8, 0.3], [0, 2.8, -1.4]], 1.3, 16, { closed: 1, out: 0.25, r: 0.26, sides: 4 });
  s.on({ mat: GOLD }).both((x) => s.plate(0.7 * x, 2.85, 0.85, 1, 0.36, 0.16, { rot: [0.1, 0.4 * x, 0] })).cyl(0, 2.85, 1.05, 0.36, 0.42, 0.18, 8, { rot: [1.5, 0.2, 0] });

  yield;
  // ---- head: burnt skin on his left, bare skull on his right
  s.on({ bone: 'head', mat: SKIN, k: 0.16, g: 2 }).ell(0, 6.64, 0.9, 0.9, 0.64, 0.9).cone(0, 6, 0.8, 0, 6.2, 1, 0.6, 0.6);
  s.on({ mat: PALE, k: 0.07 }).box(0, 6, 1.5, 0.56, 0.2, 0.36, 0.2);
  s.both((x) => s.ell(0.7 * x, 6.1, 1.4, 0.3, 0.2, 0.35).cone(0.9 * x, 6.8, 1.4, 0.1 * x, 6.6, 1.88, 0.14, 0.18, { mat: SKIN }).cone(0.6 * x, 6, 1.75, 0, 6, 1.93, 0.12, 0.13));   // cheeks, brows, gums
  s.ell(-0.9, 6.3, 1, 0.96, 1.3, 1.3, { mat: MUSCLE }).paint().ell(-0.9, 6.3, 1, 0.86, 1.3, 1.3, { mat: BONE, k: 0.03 }).paint();
  s.on({ mat: DARK, k: 0.04 }).ell(0, 6.1, 1.98, 0.12, 0.15, 0.2).cut().ell(0, 6.1, 1.92, 0.15, 0.18, 0.2).paint().ell(0, 5.74, 1.45, 0.62, 0.13, 0.5).paint();
  s.both((x, n) => {
    const r = x > 0 ? 0.2 : 0.29;
    s.bone('eye' + n, 'head', 0.4 * x, 6.36, 1.72).on({ mat: DARK }).ell(0.4 * x, 6.34, 1.9, 0.29, r, 0.28).cut().ell(0.4 * x, 6.34, 1.8, 0.33, r + 0.03, 0.32, { rag: 0.03 }).paint();
    s.glow('eyes', 0.4 * x, 6.36, 1.72, x > 0 ? 0.25 : 0.2, 0.18, 0.13, { g: new SphereGeometry(1, 8, 4, 0, 6.283, 1.2, 1.94), rot: [0, 0, 0.4 * x], bone: 'eye' + n }).cyl(0.37 * x, 6.32, 1.855, 0.06, 0.06, 0.03, 8, { mat: DARK, rot: [1.57, 0, 0] });   // cut off flat by the angry brow
  });
  // ---- jaw, and two long rows of teeth with the light between them
  s.on({ bone: 'jaw', mat: SKIN, k: 0.1, g: 1 }).both((x) => s.cone(0.8 * x, 6, 0.95, 0.76 * x, 5.5, 1.15, 0.14, 0.18).cone(0.76 * x, 5.5, 1.15, 0.36 * x, 5.28, 1.8, 0.2, 0.16));
  s.ell(0, 5.28, 1.6, 0.52, 0.17, 0.45).box(0, 5.28, 1.9, 0.36, 0.16, 0.18, 0.13, { mat: PALE }).ell(0, 5.5, 1.6, 0.5, 0.14, 0.44, { mat: DARK, k: 0.04 }).paint().ell(-0.85, 5.5, 1.42, 0.8, 0.8, 1, { mat: BONE, k: 0.03 }).paint();
  s.horn([[0.4, 5.4, 1.9, 0.07], [0.4, 5.1, 2, 0.05], [0.4, 4.9, 2, 0.08], [0.4, 4.8, 2, 0.01]], { mat: GOO, root: 0 });
  s.glow('sacs', 0, 5.64, 1.3, 0.5, 0.13, 0.4, { seg: 8 });
  for (let i = 0; i < 13; i++) {
    const a = i < 7, x = (a ? i - 3 : i - 9.5) * 0.18, h = 0.29 + 0.1 * rnd(i);
    s.on({ bone: a ? 'head' : 'jaw' }).at(x, (a ? 5.98 : 5.28) + 0.2 * x * x, 1.94 - 1.2 * x * x, [3.14 * a, 0, 0], () => s.horn([[0, 0, 0, 0.07], [0, h * 0.6, 0, 0.1], [0, h, 0, 0.06]], { sides: 4, root: 0, mat: i === 2 ? GOLD : BONE }));
  }

  yield;
  // ---- crown: crooked blades on a heavy band, tied with bent rebar; his left half breaks away
  s.on({ bone: 'crown', g: 2, mat: GOLD }).ring(0, 7, 0.9, 0.95, 0.14, { sides: 4, seg: 9, rot: [1.57, 0, 0] });
  for (let i = 0; i < 9; i++) s.on({ bone: i > 3 ? 'plate4' : 'crown' }).at(0, 7, 0.9, [0, (i - 4) * 0.7, 0], () => s.piece(blade(0.24, i === 4 ? 1.2 : 0.7 + 0.4 * rnd(i)), 0, 0, 0.92, { rot: [0.2, 0, 0.4 * rnd(i) - 0.2] }));
  s.on({ mat: STEEL }).ring(0, 7.35, 0.9, 1.1, 0.07, { sides: 4, seg: 9, rot: [1.7, 0.1, 0] }).horn([[0.8, 7.4, 1.6, 0.07], [1.4, 7.4, 1.2, 0.07], [1.7, 7.8, 1.2, 0.06]], { root: 0 });   // (still on plate4: it goes with the broken half)
  s.on({ bone: 'plate3', mat: GOLD }).cyl(1.05, 5.3, 1.25, 0.6, 0.7, 0.2, 9, { rot: [1.3, 0, 0] }).cyl(1.05, 5.33, 1.36, 0.2, 0.3, 0.2, 6, { mat: SHARD, rot: [1.3, 0, 0] });   // a great seal on his breast

  yield;
  // ---- the lamp he tore out of the road, its concrete foot still on it
  s.bone('mace', 'handR', -3.5, 0.1, 1.2).bone('lamp', 'mace', -2.1, 7.9, 1.2).on({ bone: 'mace', mat: STEEL }).horn([[-3.5, 0.6, 1.2, 0.17], [-3.5, 7.3, 1.2, 0.14], [-3.1, 7.9, 1.2, 0.12], [-2, 8, 1.2, 0.1]], { sides: 6, root: 0 });
  s.plate(-2.1, 8, 1.2, 1.1, 0.26, 0.6).glow('eyes', -2.1, 7.82, 1.2, 0.42, 0.2, 0.25, { seg: 8, bone: 'lamp' }).rock(-3.5, 0.7, 1.2, 0.72, 0.62, 0.7, 3);
  for (let i = 0; i < 4; i++) s.piece(blade(0.1, 0.9), -3.5, 0.7, 1.2, { rot: [0, 0, i * 1.6 + 0.7] });

  // ---- the cape: torn strips, each one a fold, gold at its edges, blown to his left
  s.on({ bone: 'cape' });
  for (let i = 0; i < 15; i++) {
    const x = i * 0.24 - 1.6, y = Math.abs(i - 5) < 2 ? 1.9 : 0.15 + 0.5 * rnd(i);
    s.horn([[x, 6.3, -1, 0.2], [x * 0.9, 4.8, -1.5 - 0.3 * (i % 2), 0.24], [x * 1.2, 2.9, -1.8, 0.27], [x * 1.9 + 0.4, y + 0.6, -2.2, 0.33], [x * 1.95 + 0.4, y, -2.3, 0.01]], { mat: i % 14 ? CAPE : GOLD, sides: 4, root: 0 });
  }

  // ---- the light breaks out: chest, shoulders, forearms, one thigh
  for (const [bone, u, y, z, a, k, w] of [['chest', 0.75, 4.8, 1.3, 0.8, 6, 0.12], ['delt', 2, 5, 1, 2.4, 5, 0.12], ['delt', 2.65, 6, 0.6, 3.5, 4, 0.16], ['fore', 2.8, 4.1, 0.3, 2.6, 4, 0.1]]) {
    yield;
    s.both((x, n) => crack(s.on({ bone: bone[4] ? bone : bone + n, g: 0 }), u * x, y, z, a * x, k, w));     // (the chest is one bone)
  }
  crack(s.on({ bone: 'legL' }), 1.2, 2.3, 0.6, 2.8, 5, 0.12);
  s.on({ bone: 'head', g: 2, mat: GOO }).drip(0.78, 6.8, 1.6, 0.7, 0.08);

  yield;
  // ---- only in his acts: crystals that hover around his head, beams of the light he cannot hold
  SHARDS.forEach((b, i) => { const a = (i - 2.5) * 0.5, x = 3.7 * Math.sin(a), y = 5.6 + 3.2 * Math.cos(a); s.bone(b, null, x, y, -1).on({ bone: b, mat: SHARD }).piece(blade(0.4, 1.9), x, y - 0.8, -1, { rot: [0, 0, -a], root: 0 }); });
  s.bone('propRays', 'chest', 0, 4.4, -0.7).on({ bone: 'propRays' });
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + rnd(i) * 0.4, l = 8 + 4 * rnd(i + 3), x = Math.sin(a) * l, y = Math.cos(a) * l; s.glow('core', 0, 4.4, -0.7, 1, 1, 1, { g: tube([[0, 0, 0, 0.05], [x * 0.45, y * 0.45, 0, 0.42], [x, y, 0, 0.01]], 4) }); }
  return {
    sc: s, cells: { 0: 0.17, 1: 0.09, 2: 0.085, 3: 0.12 }, look: { sacs: 0xB45CFF, eyes: 0xDDB8FF, core: 0xB03CFF, coreK: 3 },
    anim,
  };
}

const VIOLET = 0xC77DFF, SHARDS = [0, 1, 2, 3, 4, 5].map((i) => 'propShard' + i), _q = new Quaternion(), _v = new Vector3(), _w = new Vector3();

/** o1 the crystals hover · o2 the lamp post stands upright, whatever his arm does; once he has let go of it: 1 + how much of its flight is over (2: it lies on the road far behind him) · o3 the lamp: its size over the usual (-1 = off) · o4 how far the beams reach (0-1) · o6 his eyes: 0 open, 1 shut, 2 only the left one open */
function anim(by, a, p) {
  by.cape.rotation.set(0.1 * (Math.sin(a.t * 1.3) * 0.5 + a.gait + a.raise), 0, 0.1 * a.swing);
  by.eyeL.scale.y = Math.abs(1 - p[C.o6]); by.eyeR.scale.y = Math.max(0, 1 - p[C.o6]);
  by.lamp.scale.setScalar(1 + p[C.o3]);
  const h = by.handR, r = by.propRays, m = by.mace, d = m.userData, f = d.from, s = Math.sqrt(2 - p[C.o2]), k = 1 - s;
  if (m.parent !== h) { m.position.set(f.x * s + d.to * k, f.y + k * (0.6 + 24 * s), f.z - 22 * k); m.rotation.set(-1.65 * k, 0, 5.8 * k); }
  if (a.loose) return;
  h.rotation.set(h.rotation.x, 0, 0);
  h.quaternion.slerp(by.foreR.getWorldQuaternion(_q).invert(), p[C.o2]);
  r.scale.setScalar(p[C.o4]); r.rotation.z = a.t * 1.4;
  for (let i = 0; i < 6; i++) { const b = by[SHARDS[i]], k = p[C.o1]; b.scale.setScalar(k); b.position.y = b.userData.at.y - 2 * (1 - k) + 0.16 * Math.sin(a.t * 2.3 + i * 1.9); b.rotation.y = Math.sin(a.t + i) * 0.7; }
}

export const FORMS = { prime };

/** Where joint a of his is. */
const spot = (u, a, v) => u.rig.sculpt.by[a].getWorldPosition(v);

export const ACTS = {
  prime: {
    marks: {
      /** The higher the louder. */
      sound(fx, g, u, name, pitch) { fx.sound(name, g.x, g.z, pitch / 2, pitch); },
      /** Lightning from joint a to joint b, or from one crystal to the next. */
      arc(fx, g, u, a, b, sys, n) { spot(u, a || SHARDS[n % 5], _v); spot(u, b || SHARDS[n % 5 + 1], _w); fx.bolt(_v.x, _v.y, _v.z, _w.x, _w.y, _w.z, VIOLET); },
      /** Lightning to all sides, from r m on: over the road around the lamp post, or (up 1) out of his breast, with a wave over the road. */
      star(fx, g, u, r, up) {
        spot(u, up ? 'core' : 'mace', _v);
        if (up) fx.decal('wave', _v.x, _v.z, 16, 0.6, VIOLET);
        for (let i = 0; i < 5; i++) { const x = Math.sin(i * 1.26 + 0.3), y = Math.cos(i * 1.26 + 0.3), z = y * (1 - up); fx.bolt(_v.x + x * r, _v.y + y * up * r, _v.z + z * r, _v.x + x * (r + 5), _v.y + y * up * (r + 5), _v.z + z * (r + 5), VIOLET); }
      },
      /** Under joint a the road breaks, and what shines out of the cracks is violet (gone before the road has carried it to the squad: it is no danger). */
      quake(fx, g, u, a, r) { spot(u, a, _v); fx.shock(_v.x, _v.z, r); fx.decal('crack', _v.x, _v.z, 3 * r, 3, VIOLET); fx.shards(_v.x, 1, _v.z, 6 * r, VIOLET); fx.addTrauma(0.5); fx.haptic(80); fx.sound('rail', _v.x, _v.z, 1, 0.7); },
      /** He lets go of the lamp post: it stands on its own. */
      plant(fx, g, u) { const by = u.rig.sculpt.by, m = by.mace; by.torso.parent.attach(m); m.position.y = 0.1; m.userData.from = m.position.clone(); m.userData.to = -2 - g.x; },
    },
    /** Comes out of the haze in the dark, only his eyes, his cracks and the lamp are to be seen; lifts the lamp, it flickers, goes on, the light runs down him; stamps it into the road; then he only looks. */
    enter: {
      roarAt: -1,
      z: '0 0 .6 4.8d', feet: '0 0 .6 4.8d', lift: '0 0', gait: '0 1 .6 1 .7 0 1.9 0 2 1', home: '0 0 1.9 0 2.3 1',
      down: '0 .1 .84 -.1 1.2 .45a 1.6 .05 2.4 0', lean: '0 .2 .6 .2 .84 -.16 1.2 .3a 1.6 0', chest: '0 .15 .6 .2 .84 -.2 1.2 .15a 1.6 0', twist: '0 0 .6 0 .84 .3 1.2 .3 1.6 0',
      nod: '0 .25 .6 .25 .84 -.2 1.2 -.15a 1.6 .15 1.9 .2 2.4 0', look: '0 0 .6 0 .84 -.35 1.2 -.3 1.6 0', tilt: '0 0 1.6 0 1.9 -.15 2.2 0', jaw: '0 0 1.1 0 1.2 .5a 1.4 0 1.6 .2 2.2 0',
      armR: '0 .3 .6 .4 .84 1.1o 1.1 1.1 1.2 .5a 1.9 .4 2.4 0', armL: '0 0 .6 0 .84 -.4 1.2 .3a 1.6 0', outL: '0 .2 .6 .2 .84 .6 1.2 .9a 1.6 .3 2.4 0', outR: '0 -.3 .6 -.6 .84 -1 1.2 -1 1.6 -.6 1.9 -.6 2.4 0', bend: '0 .1 1.1 .1 1.2 .5a 1.6 -.3 1.9 -.3 2.4 0',
      eyes: '0 .3 .84 .3 .86 2d 1.2 .4 1.4 .4 1.6 2.2 2.4 0', dark: '0 1 .84 1 1.1 .3 1.9 .3 2.2 0', dim: '0 0 .1 .5 .84 .5 1.1 .2 1.9 .2 2.2 0', glow: '0 0 1.2 .4h 1.5 0d',
      o2: '0 1 1.9 1 2.3 0', o3: '0 -.5 .64 .2h .69 -1h .74 .4h .78 -1h .86 .9h 1.1 .2 2.4 0',
      cam: '0 0 .6 1 1.9 1 2.4 0', cy: '0 3.4 .6 1.5 1.1 1.5 1.3 4d 1.6 2.4 2.4 4', ch: '0 20 .6 15 .84 16 1.1 15 1.3 16.5d 1.6 11.4 1.9 9.4 2.4 17', cl: '0 5.7 .6 3.8 .84 4.5 1.1 4 1.3 2.1d 1.6 4 2.4 3.4',
      marks: [[.26, 'step', 1, 1.6], [.54, 'step', -1, 2], [.64, 'arc', 'crown', 'lamp'], [.74, 'arc', 'crown', 'lamp'], [.86, 'arc', 'crown', 'lamp'], [.86, 'sound', 'crack', 1], [1.2, 'quake', 'mace', 3], [1.21, 'star', 0, 0], [1.28, 'star', 3, 0], [1.35, 'star', 6, 0], [1.6, 'sound', 'roar', .6]],
    },
    /** Throws himself open: the light floods his cracks and lifts him off the road, the crystals rise out of his shoulders and stay. */
    rage: {
      down: '0 0 .14 .5d .3 -.1 .9 -.1 1 .5a 1.3 0', y: '0 0 .26 0 .5 .5d .84 .6 1 0a', lift: '0 0', glow: '0 0 .28 .8h .6 .4 1.3 .2', o2: '0 0 .15 1 1 1 1.3 0',
      marks: [[.28, 'beat'], [.28, 'sound', 'rail', .8], [1, 'step', 1, 3]],
    },
    fury: 'o1 1 0 1.57 glow .16 0 1.57 glow .08 4 0', furyMarks: [[.24, 'arc']], steam: false,
    /** The light breaks out of him and turns; he lets go of the lamp and pushes it back in with both hands; it works — for a moment. The burst hurls the lamp post far down the road: nothing stands before his last look. The crown spins on the road like a coin. */
    die: {
      keep: 'crown', o1: '0 1',
      armL: '0 0 .1 1.5d .3 .55', armR: '0 0 .14 .3 .34 .45', outL: '0 0 .1 1d .3 -1.1', outR: '0 0 .14 -.3 .34 -1.1', bend: '0 0 .3 -.35', shake: '0 0 .06 .6 .8 1.6 .92 0',
      core: '0 0 .1 .5h .8 .6 .92 -.6 1.2 0h', glow: '0 0 .1 .4h .28 .2 .3 .5h .5 .3 .52 .6h .8 .6 .92 .05a 1.2 0h', dark: '0 0 .84 0 .94 .7 1.2 0h', eyes: '0 0 .06 1 .9 .4 .96 2 1.7 .8 2.5 .8 2.52 2.5h 2.8 -1h',
      o2: '0 1 1.2 1 2 2d', o3: '0 0 .9 -1h', o4: '0 0 .09 .4h .3 .7h .52 1h .8 1 .92 0a', o6: '0 0 2.1 0 2.2 1 2.5 1 2.56 2.5o 2.72 2.5 2.78 1',
      ky: '1.2 0 1.35 .2d 1.7 -1a', kx: '1.2 0 1.7 1', kz: '1.2 0 1.7 1.8', ktip: '1.2 0 1.6 1.57 2 1.5 2.42 0a', kturn: '1.2 0 1.7 9 2.1 15 2.42 18d',
      marks: [[.08, 'sound', 'rail', 1], [.14, 'plant'], [.3, 'sound', 'rail', 1.2], [.52, 'sound', 'rail', 1.5], [1.2, 'star', 1, 1], [1.2, 'quake', 'core', 4], [1.2, 'burst', 1.3], [1.68, 'bonk', .6, 1], [1.7, 'bonk', .9], [2, 'bonk', .7], [2.42, 'bonk', .5, 1]],
    },
  },
};
