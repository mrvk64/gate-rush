// js/form_jugg.js — GATE RUSH: the JUGGERNAUT (1.8.0): a riot zombie welded into a boiler. Kit: bosskit.js, contract: bossforms.js.
import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';
import { Sculpt } from './bosskit.js';
import { mats, SKIN, PALE, MUSCLE, BONE, CLOTH, DARK, GOO, PAINT, RUST, STEEL, THREAD } from './bossforms.js';
import { C } from './bossacts.js';

const BOOT = 13, IRON = 14;

/**
 * Armour: the surface through the rings R = [[y, radius], …] of n sides around the y axis as nu bevelled slabs a ring, each with the material m(i, j)
 * (0: a hole). i = 0 is in front (moved by p sides) and runs to +x, j upward. A slab's face is g smaller than its base and stands k times as far
 * from the axis; h = slant per side, cut off at y −1 and 5. A hollow part (k > 1) is black inside: one looks into the helmet when he throws his head back.
 */
function slabs(s, R, n, p, nu, m, k = 1.06, g = 0.06, h = 0) {
  const V = (i, j) => { const a = (i + p) / n * Math.PI * 2, r = R[j][1] * (1 + Math.cos(a * 3 + j * 2) * 0.03); return new Vector3(Math.sin(a) * r, Math.min(5, Math.max(-1, R[j][0] + i * h)), Math.cos(a) * r); };
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < nu; i++) {
    const c = [V(i, j), V(i + 1, j), V(i + 1, j + 1), V(i, j + 1)], o = c[0].clone().lerp(c[2], 0.5), a = new BufferGeometry(), q = m(i, j);
    a.setFromPoints([...c, ...c.map((p) => p.clone().lerp(o, g).multiply(new Vector3(k, 1, k)))]);
    a.setIndex([4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2, 3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7, 0, 2, 1, 0, 3, 2]); a.computeVertexNormals();
    if (k > 1) a.setAttribute('aRoot', new Float32BufferAttribute([-0.7, -0.7, -0.7, -0.7, 1, 1, 1, 1], 1));
    if (q) s.piece(a, 0, 0, 0, { mat: q });
  }
}

export function* juggernaut() {
  const s = new Sculpt(mats({
    [SKIN]: { c: 0x6E7F68, c2: 0x98A984 }, [PALE]: { c: 0x9AA98A, c2: 0xBFCBA4 }, [CLOTH]: { c: 0x545D7C, c2: 0x3C424E }, [BONE]: { c: 0xF2EAD0, c2: 0xD0C3A0 },
    [STEEL]: { c: 0xA4B1C3, c2: 0x758092, m: 0.1, f: 1 }, [PAINT]: { c: 0xF0B31E, c2: 0xB5821A, m: 0, f: 1 }, [RUST]: { c: 0x9A5228, c2: 0xB8703A, f: 1 },
  }, { c: 0x6E5A48, c2: 0x54443A }, { c: 0x545D6C, c2: 0x3C424E, r: 0.5, f: 1 }));
  s.bone('torso', null, 0, 2.3, -0.2).bone('chest', 'torso', 0, 3.2, -0.1).bone('head', 'chest', 0, 5.4, 0.9).bone('jaw', 'head', 0, 5.4, 1).bone('core', 'chest', 0, 3.8, 1);
  s.both((x, n) => {
    s.bone('arm' + n, 'chest', 2.2 * x, 5, 0).bone('delt' + n, 'chest', 2.2 * x, 5, 0, 'arm' + n).bone('fore' + n, 'arm' + n, 3 * x, 3.4, 0).bone('hand' + n, 'fore' + n, 3 * x, 2, 0.7);
    s.bone('leg' + n, null, 0.9 * x, 2.1, -0.2).bone('shin' + n, 'leg' + n, 1.4 * x, 1.3, 0.1);
  });
  s.bone('plate1', 'deltL', 2.6, 6, 0.6).bone('plate2', 'deltR', -2.5, 6, 0).bone('plate3', 'chest', 0, 4, 0.6).bone('plate4', 'shinR', -1.4, 1.2, 0.6).bone('door', 'plate3', 0.8, 3.7, 1.8);
  s.bone('visor', 'plate3', 0, 5.4, 0.9);                   // the helmet: a part of the boiler that sits on his head (wear)

  // ---- body: hips, waist, rib cage, hump, neck; the rolls the boiler squeezes out below and above
  s.on({ bone: 'torso', mat: CLOTH, k: 0.26, g: 0 }).ell(0, 2, -0.2, 1.3, 0.48, 1);
  s.on({ mat: SKIN, k: 0.27 }).cone(0, 3, 0, 0, 3.8, 0, 1.2, 1);
  s.on({ bone: 'chest' }).ell(0, 4.6, 0, 1.5, 0.9, 1).ell(0, 5.1, -0.48, 1.6, 0.82, 0.9).both((x) => s.cone(1.6 * x, 5.2, -0.1, 0.5 * x, 5.5, 0.42, 0.6, 0.5));
  s.on({ mat: PALE, k: 0.09 }).ell(0, 2.4, 0.1, 1.7, 0.48, 1.5);
  s.on({ mat: MUSCLE }).ell(0, 4, 1, 1.4, 2, 0.9, { mat: PALE, k: 0.28 }).paint().both((x) => s.ell(2 * x, 5.7, 0.32, 0.9, 0.42, 0.9, { rag: 0.28 }).paint()).ell(0, 3.8, 1, 1.2, 1.2, 1, { rag: 0.28 }).paint();
  s.on({ mat: DARK }).ell(0, 3.8, 1.3, 0.7, 0.7, 0.8).cut().ell(0, 3.8, 1, 0.9, 0.9, 0.9, { rag: 0.1 }).paint();
  s.on({ bone: 'core' }).glow('core', 0, 3.75, 1, 0.55, 0.55, 0.48, { seg: 14 });

  yield;
  // ---- arms: the left one swollen between its cables, a fist
  s.both((x, n) => {
    const b = 1 + x * 0.06;
    s.on({ bone: 'delt' + n, mat: SKIN, k: 0.27, g: 0 }).ell(2.3 * x, 5, 0, 0.9 * b, 0.82 * b, 0.9 * b);
    s.on({ bone: 'arm' + n }).cone(2.5 * x, 4.7, 0, 3 * x, 3.5, 0, 0.72 * b, 0.62 * b).ell(2.6 * x, 4.1, 0.48, 0.42 * b, 0.62, 0.42 * b, { k: 0.09, rot: [0, 0, 0.42 * x] });
  });
  s.on({ bone: 'foreR' }).ell(-3, 3.3, 0, 0.785, 0.42, 0.8, { rot: [-0.4, 0, 0] });
  s.on({ bone: 'foreL', k: 0.07, g: 3 });
  s.at(3, 3.3, 0, [1, 0, 0], () => { for (let i = 0; i < 4; i++) s.ell(0, 0, i * 0.48 + 0.19, 0.84 - i * 0.07, 0.84 - i * 0.07, 0.36).ring(0, 0, i * 0.48, 0.8 - i * 0.07, 0.09, { mat: IRON }); });
  s.on({ bone: 'handL' }).at(2.9, 1.4, 1, [0.1, -0.2, 0], () => {
    s.box(0, 0, 0, 0.62, 0.42, 0.48, 0.2).on({ k: 0.05 });
    for (let f = -1.5; f < 2; f++) s.cone(f * 0.32, 0, 0.48, f * 0.32, -0.48, 0.42, 0.19, 0.2);
    s.cone(-0.62, 0, 0.19, 0, -0.27, 0.72, 0.19, 0.14);
  }, 1.1);

  yield;
  // ---- legs, boots with steel toes
  s.both((x, n) => {
    s.on({ bone: 'leg' + n, mat: CLOTH, k: 0.26, g: 0 }).cone(0.9 * x, 2, -0.2, 1.4 * x, 1.4, 0.1, 0.9, 0.8);
    s.on({ bone: 'shin' + n, mat: BOOT, k: 0.12 }).at(1.5 * x, 0, 0.1, [0, 0.19 * x, 0], () => s.cone(0, 1.1, -0.2, 0, 0.62, -0.2, 0.72, 0.6).ell(0, 0.62, 0.6, 0.82, 0.62, 1).cyl(0, 0.2, 0.8, 0.9, 1, 0.42, 8, { mat: STEEL }));
  });

  yield;
  // ---- head: a bulldog, built around its joint
  const H = (f) => s.at(0, 5.4, 0.95, 0, f);
  s.on({ bone: 'chest', mat: SKIN, k: 0.27 }).cone(0, 5.2, 0.32, 0, 5.6, 0.82, 0.72, 0.6);
  H(() => {
    s.on({ bone: 'head', mat: PALE, k: 0.15, g: 2 }).ell(0, 0.5, 0, 0.6, 0.62, 0.66).cone(0, 0, 0, 0, 0.2, 0.42, 0.48, 0.5);
    s.on({ k: 0.09 }).both((x) => s.cone(0.13 * x, 0.14, 0.82, 0.62 * x, -0.32, 0.6, 0.19, 0.27)).ell(0, 0.2, 0.9, 0.25, 0.14, 0.13);
    s.ell(-0.4, 0.95, 0.1, 0.62, 0.4, 0.6, { mat: MUSCLE, rag: 0.2 }).paint();
    s.both((x) => {
      const rot = [0, 0, 0.42 * x];
      s.on({ mat: PALE, k: 0.06 }).cone(0.48 * x, 0.74, 0.5, 0, 0.42, 0.86, 0.12, 0.16);
      s.on({ mat: DARK, k: 0.04 }).ell(0.3 * x, 0.35, 0.86, 0.25, 0.14, 0.25, { rot }).cut().ell(0.4 * x, 0.32, 0.6, 0.46, 0.25, 0.6, { rot, rag: 0.03 }).paint().ell(0.13 * x, 0.15, 1, 0.07, 0.06, 0.1).paint();
      s.glow('eyes', 0.3 * x, 0.35, 0.72, 0.19, 0.1 + 0.02 * x, 0.1, { rot }).cyl(0.27 * x, 0.34, 0.82, 0.05, 0.05, 0.03, 8, { mat: THREAD, rot: [1.57, 0, 0] });
    });
    s.on({ bone: 'jaw', mat: PALE, k: 0.1, g: 1 }).both((x) => s.cone(0.48 * x, 0.19, 0, 0.62 * x, -0.4, 0.72, 0.15, 0.27)).box(0, -0.48, 0.82, 0.7, 0.19, 0.27, 0.15).ell(0, -0.48, 0.5, 0.6, 0.19, 0.6);
    s.ell(0, -0.2, 0.5, 0.5, 0.15, 0.5, { mat: DARK, k: 0.04 }).paint();
    [0.55, 0.32, 0.48, 0.25].forEach((h, i) => s.plate(i * 0.35 - 0.5, h / 2 - 0.32, 1.1, 0.32, h, 0.18, { mat: i === 2 ? STEEL : BONE, rot: [0, 0, 0.1 - i * 0.07] }));
  });
  s.on({ mat: GOO }).drip(0.15, 5.1, 2.2, 0.5, 0.08).drip(-0.48, 5.1, 2.2, 0.3, 0.06);
  s.on({ bone: 'chest', g: 0 }).drip(0.4, 2.6, 1.6, 0.6, 0.1).both((x, n) => s.on({ bone: 'delt' + n }).drip(2.4 * x, 5.2, 1, 0.72, 0.1));

  yield;
  // ---- under the armour: the furnace ring clamped into the flesh, a stapled scar, broken pipes in the back
  s.on({ bone: 'chest', mat: IRON }).ring(0, 3.8, 1.06, 0.7, 0.13);
  for (let i = 0; i < 8; i++) s.at(0, 3.8, 1.06, [0, 0, i * 0.785], () => s.horn([[0, 0.72, 0, 0.13], [0, 1.1, 0, 0.13], [0, 1.2, -0.6, 0.02]], { sides: 4, root: 0 }));
  for (const [x, y, z, r, bone] of [[2.7, 4.3, 1, 0.48, 'armL'], [-0.48, 2.4, 1.8, 0.19, 'chest']]) {
    s.on({ bone }).box(x, y, 0.82, 0.7, 0.12, 1, 0.1, { mat: DARK, rot: [0, 0, r] }).paint();
    for (let i = -1; i < 2; i++) { const p = s.snap(x + i * 0.42, y + i * r * 0.42, z); s.plate(p[0], p[1], p[2], 0.15, 0.48, 0.25, { mat: STEEL, rot: [0, 0, r] }); }
  }
  s.on({ bone: 'chest' }).both((x) => s.cyl(1.2 * x, 5.5 - 0.2 * x, -1.2, 0.4, 0.25, 1.4, 8, { mat: STEEL, rot: [-0.2, 0, 0] }).glow('sacs', 1.2 * x, 6.3 - 0.2 * x, -1.33, 0.25, 0.6, 0.25, { seg: 6 }));
  for (let i = -2; i < 3; i++) s.rock(i * 0.2, 3.3 + i * i * 0.05, 1.33, 0.2, 0.2, 0.2, i, { mat: THREAD });

  yield;
  // ---- the boiler: two hoops, the furnace mouth with its crooked door, exhaust stacks
  s.on({ bone: 'plate3' }).at(0, 0, -0.2, 0, () => {
    slabs(s, [[2.6, 1.6], [3, 2.1], [4.45, 2.1], [4.95, 1.8], [5.15, 1.3]], 8, -0.48, 8, (i, j) => (j === 1 && !i ? 0 : (i * 3 + j) % 7 === 5 ? RUST : STEEL));
    for (const y of [3, 4.5]) {
      s.ring(0, y, 0, 2.25, 0.16, { sides: 4, seg: 8, rot: [1.57, 0, 0.39] });
      for (let i = -1.5; i < 2; i++) s.at(0, y, 0, [0, i * 0.785, 0], () => s.rock(0, 0, 2.35, 0.16, 0.16, 0.16, i, { mat: STEEL }));
    }
    s.both((x) => s.plate(0.82 * x, 3.8, 1.95, 0.2, 1.33, 0.26));
    for (let i = -1; i < 2; i++) s.cyl(i * 0.35, 3.8, 1.95, 0.07, 0.09, 1.33, 6, { rot: [0, 0, i ? 0 : 0.15] });
    s.on({ bone: 'door' }).at(0.84, 3.7, 1.95, [0, -0.48, 0.14], () => { s.plate(0.65, 0, 0, 1.2, 1.33, 0.18, { mat: STEEL }); for (let i = -1; i < 2; i++) s.plate(0.65, i * 0.3, 0.1, 0.8, 0.1, 0.1); });
    s.on({ bone: 'plate3' }).both((x) => {
      const h = 0.14 - x * 0.2;
      s.cyl(1.2 * x, 5.5 + h, -1.1, 0.48, 0.48, 1.9, 8).horn([[1.2 * x, 4.3, -1.1, 0.3], [1.2 * x, 6.7 + h, -1.1, 0.3], [1.3 * x, 7 + h, -1.1, 0.3], [1.9 * x, 7.5 + h, -0.72, 0.4]], { sides: 8, root: 0, mat: STEEL });
      s.glow('sacs', 1.85 * x, 7.45 + h, -0.72, 0.3, 0.26, 0.25, { seg: 8 });
    });
    s.at(-1.4, 3.8, 1.45, [0, -0.785, 0], () => s.cyl(0, 0, 0, 0.42, 0.42, 0.2, 10, { mat: BONE, rot: [1.57, 0, 0] }).ring(0, 0, 0.08, 0.42, 0.08, { mat: RUST }).plate(0.08, 0.08, 0.12, 0.5, 0.08, 0.05, { mat: THREAD, rot: [0, 0, 0.7] }));
  });

  yield;
  // ---- the helmet, torn open on one side
  H(() => {
    s.on({ bone: 'visor' });
    slabs(s, [[0.05, 0.9], [0.25, 1], [0.5, 1], [1, 0.8], [1.25, 0.4], [1.35, 0]], 10, -0.2, 10, (i, j) => ((j < 3 && !i) || (j < 2 && i === 1) || (j === 1 && i === 9) ? 0 : STEEL));
  });

  yield;
  // ---- the plough blade on the left shoulder; a hatch with its hand wheel on the right one
  s.on({ bone: 'plate1' }).at(1.6, 6.3, 1.85, [0, 0, -1.4], () => slabs(s, [...Array(12)].map((_, j) => [j - 1, 2.2 + j * 0.07]), -20, 7, 6, (i, j) => (i > 4 ? STEEL : j & 1 ? PAINT : IRON), 0.95, 0, -0.8), 0.5);
  s.on({ bone: 'plate2' }).at(-2.4, 5.95, 0, [1.4, -0.32, 0], () => {
    slabs(s, [[-1, 1.2], [0.8, 1.2], [1, 0.9], [1, 0]], 8, -0.48, 8, (i, j) => (j === 1 ? IRON : STEEL));
    s.ring(0, 1.25, 0, 0.55, 0.08, { mat: RUST, rot: [1.57, 0, 0] });
    for (let i = 0; i < 3; i++) s.plate(0, 1.2, 0, 1.1, 0.1, 0.13, { mat: RUST, rot: [0, i * 1.06, 0] });
  });

  yield;
  // ---- the engine block on the right forearm: pistons for knuckles
  s.on({ bone: 'foreR' }).at(-3, 2.3, 0.6, [-0.4, 0, 0], () => {
    s.plate(0, 0, 0, 1.4, 1.8, 1.4, { bevel: 0.2 }).both((x) => s.plate(0.48 * x, 0.1, 0.7, 0.5, 1.5, 0.4, { mat: STEEL, bevel: 0.09, rot: [0, 0.62 * x, 0] }));
    [1.2, 1.4, 1.33, 1.1].forEach((h, i) => {
      const u = i * 0.35 - 0.55;
      s.cyl(u, -h, 0.18, 0.12, 0.12, 0.8, 6, { mat: STEEL }).cyl(u, -h - 0.32, 0.2, 0.2, 0.2, 0.32, 8, { mat: STEEL }).glow('sacs', 0, 0.6 - i * 0.32, 0.7, 0.27, 0.06, 0.1, { seg: 8 });
      s.horn([[-0.6, 0.6 - i * 0.32, 0.1, 0.13], [-1.1, 1 - i * 0.32, 0, 0.13], [-0.62, 1.8 - i * 0.2, -0.28, 0.14]], { mat: RUST, root: 0 });
    });
  });
  // ---- the striped knee guard
  s.on({ bone: 'plate4' }).at(-1.33, 1.5, 0, [-0.28, -0.2, -0.4], () => slabs(s, [[-0.5, 1], [0.5, 1.1]], 14, -2.5, 5, (i) => (i & 1 ? IRON : PAINT), 1.1, 0));
  return { sc: s, cells: { 0: 0.18, 1: 0.09, 2: 0.08, 3: 0.12 }, look: { eyes: 0xFFA02A, sacs: 0xFF8A2A }, anim };
}

/**
 * What his acts move beyond the common joints: o1 the blade: 1 = down before his feet, a plough; o2 o3 the right and the left forearm turned in across his belly (rad);
 * o4 the fire door (rad, + = toward shut); o5 the boiler blown up.
 */
function anim(by, a, p) {
  if (a.loose) return;
  const k = p[C.o1], blade = by.plate1, at = blade.userData.at;
  by.armR.rotation.y += p[C.o2]; by.armL.rotation.y -= p[C.o3];
  by.door.rotation.y = Math.sin(a.t * 4) * 0.1 - a.raise * 0.5 - p[C.o4];
  if (blade.parent === by.deltL) { blade.position.set(at.x + (2.4 - 5 * k) * k, at.y, at.z + 3.2 * k); blade.rotation.set(-1.15 * k, 0, 0.17 * k); blade.scale.setScalar(1 + 0.35 * k); }   // (round his head, not through it)
  if (by.plate3.parent === by.chest) { by.plate3.scale.setScalar(1 + p[C.o5]); wear(by); }
}

/** The boiler reaches up to his chin, so he opens his mouth by lifting his head out of it; the helmet goes where the head goes. Until the boiler is torn off him. */
function wear(by) {
  const head = by.head, helmet = by.visor, jaw = Math.max(0, by.jaw.rotation.x);
  head.position.y += 0.6 * jaw; head.rotation.x -= 0.5 * jaw;
  helmet.position.subVectors(head.position, by.plate3.position); helmet.quaternion.copy(head.quaternion); helmet.scale.copy(head.scale);
}

export const FORMS = { juggernaut };

const _v = new Vector3(), O = {};

/** n bits of `kind` from _v, (vx, vy, vz) m/s fast; what is left out is as that kind has it (color 9: white). */
function puff(fx, kind, n, vx, vy, vz, size, spread, life, color) {
  O.vx = vx; O.vy = vy; O.vz = vz; O.size = size; O.spread = spread; O.life = life; O.colorIdx = color;
  fx.emit(kind, _v.x, _v.y, _v.z, n, O);
}

/** Where his steam comes out, the left hole of two: sound, joint, place on it, m/s. Under the boiler, its stacks, the broken pipes in his back; the pipes whistling. */
const HOLES = [['nightFlare', 'plate3', 1.8, -1.2, 1, 11, -3, 4], ['nightFlare', 'plate3', 1.9, 3.7, -1.5, 2, 9, 0], ['splat', 'chest', 1.2, 3.1, -1.2, 2, 11, 1], ['kettle', 'chest', 1.2, 3.1, -1.2, 2, 11, 1]];

export const ACTS = {
  juggernaut: {
    /** Far too fast, the blade down like a plough; digs his heels in, rocks, lets off steam, bangs his fist on the boiler, twice, bellows. */
    enter: {
      from: -45, z: '0 0 .84 17.5d', feet: '0 0 .84 17.5d', gait: '0 1 .46 1 .5 0 1.8 0 1.9 1', o1: '0 1 .5 1 .6 0', roarAt: 1.38,
      tip: '0 .1 .46 .1 .6 -.7d .84 -.6 .95 .3 1.04 -.08 1.15 0a', down: '0 .4 .6 .2a .95 .4 1.04 .15 2.4 0a', twist: '0 0 .95 0a 1.04 -.25 1.1 .15a 1.2 -.25 1.28 .2a 1.4 0',
      lean: '0 .5 .46 .6 .6 .1d .82 .1 .95 .3 1.04 -.08 1.3 0 1.36 -.12 1.44 .3o 2.4 0', chest: '0 .2 .95 .15 1.04 -.12 1.3 0 1.36 -.2 1.44 .1o 2.4 0',
      nod: '0 -.55 .46 -.55 .6 1.15 .84 1.15 .95 .3 1.04 -.2 1.1 .15a 1.2 0 1.28 .2a 1.36 -.3 1.44 .2o 2.4 0', neck: '0 .35 1.3 -.2 1.44 .6 1.95 .1a', jaw: '0 1 .84 1.1 1.3 0o 1.76 1.15o 1.9 0',
      armL: '0 -1 .46 -1 .7 2.7 .95 -.4a 1.36 -1o 1.4 .8 2.4 0', armR: '0 -1 .46 -1 .58 2.6 .7 2 .82 2.5a .95 -.4 1.04 .2 1.1 -.4a 1.2 .2 1.26 -.36a 1.36 -.3 1.44 .7o 1.76 .6 2.4 0',
      outL: '0 .5 .46 .5 .6 0 1.28 .4 1.44 .8 2.4 .1', outR: '0 .5 .46 .5 .6 0 1.1 .8a 2.4 0a', bend: '0 .8 .5 .8 .6 .5 .95 .3 1.04 1.6 1.1 1.36 1.26 1.6 1.44 .7o 1.76 .6 2.4 0',
      o2: '0 0 .95 0 1.1 .89a 1.2 .3 1.28 .89a 1.4 0', o4: '0 2.5 1.1 2.5 1.15 2 1.28 2.5 1.36 -.6 1.5 0', shake: '0 .4 1.1 0 1.15 1 1.9 0', core: '0 .3 1.3 2h 2.4 0o',
      ch: '0 17 .46 13.6 1.76 11a 2.36 15', cl: '0 5 .46 2.6 1.44 3.4 2.36 3', home: '0 0 1.76 0 2.36 1',
      marks: [[.1, 'plough', 4], [.2, 'plough', 4], [.3, 'plough', 4], [.4, 'plough', 4], [.5, 'plough', 4], [.52, 'step', 1, 3], [.52, 'step', -1, 3], [.6, 'plough', 1], [.7, 'plough', 1], [.8, 'plough', 1], [.98, 'jet', 0], [.98, 'jet', 1], [1.04, 'jet', 0], [1.04, 'jet', 1], [1.1, 'clang'], [1.28, 'clang', 12], [1.38, 'roar'], [1.46, 'spew', 2], [1.62, 'spew', 1]],
    },
    /** Boils over: swells in jerks, steam from every rivet, until the boiler flies off him. Bare, he covers himself, looks up — and bellows out of both pipes. */
    armour: {
      o5: '0 0 .04 .1o .1 .05 .14 .2o .2 .16 .24 .34o', o4: '0 0 .04 1 .1 0 .14 1 .2 .2 .24 2 .3 .6', core: '0 0 .3 1.5 .8 0o .9 2a 1.4 0', shake: '0 .5 .3 2 .4 0 .9 1h 1.4 0',
      lean: '0 0 .24 .3 .4 -.3 .8 0o .9 -.3 1.4 0', chest: '0 0 .24 .3d .4 -.3 .8 0o .9 -.3 1.4 0', nod: '0 0 .24 .2 .4 -.5a .56 .5o .8 0o .9 -.4 1.4 0',
      bend: '0 0 .3 1d .4 .3 .52 1.2 .8 1.2 .9 .7 1.4 0', o2: '0 0 .4 0 .8 1o .9 0', o3: '0 0 .4 0 .8 1o .9 0', look: '0 0 .56 0 .62 .5 .72 -.5 .8 0',
      marks: [[.04, 'jet', 0], [.14, 'jet', 1], [.24, 'jet', 0], [.24, 'jet', 1], [.3, 'tear'], [.3, 'beat'], [.48, 'step', -1, 2], [.92, 'jet', 2], [.92, 'spew', 2]],
    },
    /** The rage that is left: he chuffs like a locomotive, a jet out of the left pipe, one out of the right; the fire beats with it, everything on him rattles. */
    fury: 'armL .35 10 1.57 armR .35 10 -1.57 roll .05 10 1.57 down .1 20 -1.57 core .8 20 1.57 shake .45 0 1.57',
    furyMarks: [[.314, 'jet', 2]], steam: false,
    /** Looks down at himself, swells in jerks, a whistle rises; both fists on the furnace, shaking harder and harder. For a moment nothing moves. Bang. The helmet spins on the road like a top, slower, slower; it lifts its rim, he looks out, and goes out. */
    die: {
      lean: '0 0 .1 -.3 .3 .1 .65 -.2', chest: '0 0 .1 -.3 .3 .1 .65 -.2', nod: '0 0 .1 -.5 .3 .6 .6 .4', look: '0 0 .6 0 .75 .3 .87 -.3 .95 0',
      armL: '0 0 .1 1.5 .44 0', armR: '0 0 .1 1 .55 -.3 .95 0', outL: '0 0 .1 1 .48 .2 .95 .8', outR: '0 0 .1 1 .5 .4 1.15 .7',
      bend: '0 0 .48 1.2 .95 .5', o2: '0 0 .3 -.2 .5 1.1 .95 1.6', o3: '0 0 .3 -.2 .5 1.1 .95 1.6',
      puff: '0 0 .5 0 .6 .08o .75 .14o .87 .2o', shake: '0 .2 .95 2a 1 0h', still: '0 0 1 1h', core: '0 0 1.15 2 1.16 0', glow: '0 0 .3 0 1.15 .6 1.16 0', sunk: '0 0 1.15 .2',
      keep: 'visor', hk: '1.15 1 1.32 1.1d 1.62 0a 1.7 .07d 1.78 0', ky: '1.15 -.1 1.32 0 1.62 -1a 1.7 -.93d 1.78 -1a',
      kx: '1.15 0 1.62 .95 1.9 1.05', hx: '1.15 0 1.62 .95 1.9 1.05', kz: '1.15 0 1.32 .4 1.62 -2.5', hz: '1.15 0 1.32 .4 1.62 -2.5 2.33 -2.5 2.7 -1.75o 2.8 -2.5',
      hy: '1.35 0 1.62 -.85a 2.34 -.85a 2.46 -.55o 2.72 -.55 2.8 -1a', htip: '2.34 0 2.7 -.4d 2.8 0a', hroll: '0 0', hturn: '1.15 0 1.62 12.57a 2.44 12.57 2.5 13 2.58 12.1 2.7 12.57',
      kturn: '1.15 0 1.62 11a 2.34 47.1d', ktip: '1.15 0 1.4 .3 1.78 0 1.9 .1 2.02 -.13 2.12 .1 2.2 -.1 2.27 .1 2.36 0 2.44 -.95o 2.7 -.95 2.8 0a', kroll: '1.15 0 1.32 .3 1.7 .1 1.9 -.1 2.02 .1 2.12 -.1 2.2 .1 2.36 0',
      marks: [[.16, 'step', 1, 1.8], [.38, 'step', -1, 2], [.4, 'jet', 3, 1], [.6, 'jet', 2, -1], [.6, 'spew', 2], [.74, 'jet', 2, 1], [.74, 'spew', 2], [.85, 'jet', 2], [1.15, 'burst'], [1.62, 'bonk', .9, 1], [1.78, 'bonk', .6, 1], [2.8, 'bonk', .5, 1]],
    },
    marks: {
      /** What tears the road up throws sparks to both sides, z m before him: the corners of the blade, then his heels (these: dust and lumps of asphalt as well; the cue of the brake is a quiet one, hence 2 / z). */
      plough(fx, g, u, z) {
        for (let x = -2; x < 3; x += 4) {
          _v.set(g.x + x, 0.2, g.z + z);
          puff(fx, 'spark', 20, 3 * z * x, 7, 16, 0.14, 9);
          if (z < 4) { puff(fx, 'dust', 8, 2 * x, 1, 3, 1); puff(fx, 'chip', 8, 2 * x, 6, 5, 0.42, 3); }
        }
        fx.sound(z < 4 ? 'screech' : 'hold_breach', g.x, g.z, 2 / z, 1.5); fx.addTrauma(0.05);
      },
      /** A jet of steam out of hole k, on side `side` (0: both; in his fury one after the other): thin where it comes out, thick where it ends. */
      jet(fx, g, u, k, side, sys, n) {
        const H = HOLES[k];
        if (n) side = n & 1 ? 1 : -1;
        for (let s = -1; s < 2; s += 2) if (side !== -s) {
          u.rig.sculpt.by[H[1]].localToWorld(_v.set(H[2] * s, H[3], H[4]));
          for (let i = 0.2; i < 1.1; i += 0.2) puff(fx, 'smoke', 3, H[5] * s * i, H[6] * i, H[7] * i, 0.2 + 0.8 * i, 1.2, 0.7, 9);
        }
        fx.sound(H[0], g.x, g.z);
      },
      /** His steel fist on the boiler; `fire` flames come out of it. */
      clang(fx, g, u, fire) {
        u.rig.sculpt.by.plate3.localToWorld(_v.set(-0.4, 0, 2.2));
        puff(fx, 'muzzle', 1, 0, 0, 0, 1.5); puff(fx, 'spark', 16, 0, 2, 8, 0.16, 9); puff(fx, 'flame', fire, 0, 1, 5, 0.5, 5, 0.25);
        fx.sound('hold_stagger', g.x, g.z, 2); fx.addTrauma(0.2);
      },
    },
  },
};
