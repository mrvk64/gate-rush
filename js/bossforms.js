// js/bossforms.js — GATE RUSH: the shapes of the bosses (1.8.0), sculpted with bosskit.js.
//
// Rig space: metres, feet at y 0, about 7 m tall, facing +Z (the squad); the monster's own left is +x (screen right).
// A form is a generator: every `yield` lets the builder stop for this frame; about one per five shapes or pieces (this code runs once, cold). Returns { sc, cells: { group: cell size }, look?, anim? }.
// SculptRig (bossrig.js) poses the bones by name: torso, head, jaw, arms, forearms, hands, legs, shins, feet, plate1 … plate4 (these also fly off); a form's own bones follow its anim().
import { Sculpt } from './bosskit.js';

export const SKIN = 0, PALE = 1, MUSCLE = 2, BONE = 3, CLOTH = 4, DARK = 5, GOO = 6, PAINT = 7, RUST = 8, STEEL = 9, GLASS = 10, BRAIN = 11, THREAD = 12;
/** The shared materials; a form takes them through mats({ [SKIN]: { c, c2 }, … }, extra…) to give its monster its own colours. */
const FLESH = [
  { c: 0x4F6B47, c2: 0x7D9C58, r: 0.7, n: 0.55 },                      // skin
  { c: 0x7F9A5C, c2: 0xA3B777, r: 0.68, n: 0.5 },                      // pale front: belly, chest, face
  { c: 0x6A2650, c2: 0xA24C7E, r: 0.32, n: 0.6 },                      // mutant flesh, wet (plum: never blood red)
  { c: 0xE2D6B2, c2: 0xB49E74, r: 0.5, n: 0.5 },                       // bone, teeth, claws
  { c: 0x3A3944, c2: 0x524D60, r: 0.95, n: 0.6 },                      // torn cloth
  { c: 0x1E0A1C, c2: 0x40143A, r: 0.45, n: 0.4, edge: 0 },             // mouth, sockets, wounds
  { c: 0x74D838, c2: 0xB9FF62, r: 0.1, g: 0.55, n: 0.4, edge: 0 },     // goo
  { c: 0xA8893A, c2: 0x8D6C2C, r: 0.55, m: 0.12, n: 0.7 },             // car paint
  { c: 0x6B3A1E, c2: 0x8F5229, r: 0.9, n: 0.8 },                       // rust
  { c: 0x6A6E78, c2: 0x44474F, r: 0.42, m: 0.65, n: 0.6 },             // steel
  { c: 0x16242C, c2: 0x2C4450, r: 0.08, m: 0.2, n: 0.3 },              // glass
  { c: 0xD88E98, c2: 0xAE5C6C, r: 0.3, n: 0.6 },                       // brain
  { c: 0x191316, r: 0.8, n: 0, edge: 0 },                              // stitches, pupils
];

/** The shared materials with some replaced (over = { index: { fields } }) and more appended (their indices start at 13). */
export const mats = (over, ...extra) => FLESH.map((m, i) => (over && over[i] ? Object.assign({}, m, over[i]) : m)).concat(extra);

/** Shared part, built around the palm (use it inside at()): a clawed hand hanging forward; x = 1 left, −1 right (the thumb points inward), b = width. The bone is the caller's. */
export function paw(s, x, b = 1) {
  s.on({ k: 0.16 }).cone(0.08 * x, 0.77, -0.56, 0.02 * x, 0.27, -0.2, 0.44 * b, 0.46 * b).box(0, 0, 0, 0.5 * b, 0.36 * b, 0.34 * b, 0.22, { rot: [-0.5, 0, 0] }).on({ k: 0.06 });
  for (let f = 0; f < 4; f++) {
    const u = (f - 1.5) * 0.28 * b, r = 0.185 * b * (f === 1 || f === 2 ? 1.08 : 0.94);
    s.cone(u, -0.06, 0.22, u * 1.12, -0.46, 0.54, r, r * 0.95).cone(u * 1.12, -0.46, 0.54, u * 1.2, -0.78, 0.52, r * 0.95, r * 0.72);
    s.horn([[u * 1.2, -0.72, 0.56, r * 0.66], [u * 1.24, -0.94, 0.6, r * 0.5], [u * 1.26, -1.14, 0.48, 0.015]], { mat: BONE });
  }
  const t = -0.52 * b * x;
  return s.cone(t, 0.12, -0.03, t - 0.18 * x, -0.3, 0.34, 0.2 * b, 0.15 * b).horn([[t - 0.18 * x, -0.28, 0.38, 0.11 * b], [t - 0.2 * x, -0.52, 0.44, 0.07 * b], [t - 0.16 * x, -0.72, 0.34, 0.012]], { mat: BONE });
}
/** Shared part, built around the sole's middle on the ground: a broad foot with three clawed toes, pointing at +z. */
export function foot(s) {
  s.on({ k: 0.16 }).ell(0, 0.27, 0, 0.46, 0.28, 0.7).on({ k: 0.05 });
  for (let t = 0; t < 3; t++) { const u = (t - 1) * 0.3; s.ell(u, 0.21, 0.64, 0.18, 0.18, 0.27).horn([[u, 0.24, 0.82, 0.11], [u * 1.1, 0.15, 1.0, 0.08], [u * 1.15, 0.03, 1.14, 0.012]], { mat: BONE }); }
  return s;
}

/** THE HULK (levels 1, 7, …): a knuckle-dragging giant, all back and arms, wearing the car that hit him. */
export function* hulk() {
  const s = new Sculpt(mats());
  s.bone('torso', null, 0, 2.5, -0.35).bone('chest', 'torso', 0, 3.45, -0.15).bone('head', 'chest', 0, 5.45, 0.9).bone('jaw', 'head', 0, 5.3, 1.25).bone('core', 'chest', 0, 3.92, 0.98);
  s.both((x, n) => {
    s.bone('arm' + n, 'chest', 2.1 * x, 5.0, 0.05).bone('delt' + n, 'chest', 2.1 * x, 5.0, 0.05, 'arm' + n).bone('fore' + n, 'arm' + n, 2.98 * x, 3.2, -0.1).bone('hand' + n, 'fore' + n, 2.82 * x, 1.6, 0.85);
    s.bone('leg' + n, null, 0.85 * x, 2.4, -0.35).bone('shin' + n, 'leg' + n, 1.3 * x, 1.4, 0.3).bone('foot' + n, 'shin' + n, 1.33 * x, 0.42, -0.2);
  });
  s.bone('plate1', 'foreL', 3.2, 2.4, 1.2).bone('plate2', 'armL', 2.35, 5.7, 0.3).bone('plate3', 'torso', 0, 2.6, 0.8).bone('plate4', 'legR', -1.3, 1.5, 0.8);
  yield;

  // ---- hips, belly, chest, hump
  s.on({ bone: 'torso', mat: CLOTH, k: 0.3, g: 0 }).ell(0, 2.3, -0.35, 1.15, 0.62, 0.9);
  s.on({ mat: PALE, k: 0.32 }).ell(0, 2.98, 0.2, 1.2, 0.85, 1.0);
  s.on({ mat: SKIN }).both((x) => s.cone(0.85 * x, 2.7, -0.15, 1.32 * x, 3.9, -0.05, 0.55, 0.66));
  s.on({ bone: 'chest', k: 0.4 }).ell(0, 4.2, 0.12, 1.75, 1.15, 1.18).ell(0, 5.2, -0.6, 1.95, 1.05, 1.2);
  s.both((x) => s.cone(1.7 * x, 5.5, -0.25, 0.5 * x, 5.7, 0.45, 0.68, 0.46));                       // traps
  s.on({ k: 0.14 }).both((x) => s.cone(1.65 * x, 4.55, -0.45, 1.15 * x, 3.1, -0.45, 0.62, 0.3));     // lats
  yield;
  s.on({ mat: PALE, k: 0.1 }).both((x) => s.ell(0.86 * x, 4.85, 0.95, 0.88, 0.5, 0.48, { rot: [0.25, 0.4 * x, 0.2 * x] }));   // pecs
  s.on({ bone: 'torso', k: 0.07 });
  for (let i = 0; i < 2; i++) s.both((x) => s.ell(0.36 * x, 2.62 + i * 0.4, 1.06 + i * 0.04, 0.35, 0.21, 0.2));               // belly muscles
  s.on({ bone: 'torso', mat: CLOTH, k: 0.04 }).ell(0.95, 2.75, 0.0, 1.0, 0.62, 1.7, { rag: 0.2, rot: [0, 0, 0.5] }).paint().ell(-0.75, 2.45, 0.1, 0.9, 0.36, 1.6, { rag: 0.16 }).paint();   // what is left of the overalls
  yield;
  // the open chest
  s.on({ bone: 'chest', mat: DARK, k: 0.1 }).ell(0, 3.92, 1.45, 0.74, 0.8, 0.86).cut();
  s.ell(0, 3.92, 1.1, 1.02, 1.08, 0.8, { mat: MUSCLE, rag: 0.24, k: 0.05 }).paint().ell(0, 3.92, 0.95, 0.72, 0.78, 0.62, { rag: 0.05 }).paint();
  for (let i = 0; i < 4; i++) s.both((x) => {
    const y = 4.48 - i * 0.34, l = [0.34, 0.2, 0.26, 0.42][i] + (x > 0 ? 0.08 : 0);
    s.horn([[1.12 * x, y + 0.06, 0.86, 0.13], [0.98 * x, y + 0.02, 1.4, 0.12], [0.7 * x, y - 0.04, 1.68, 0.1], [l * x, y - 0.12, 1.76, 0.03]], { mat: BONE });
  });
  yield;
  s.horn([[-0.62, 4.55, 1.2, 0.07], [-0.2, 4.15, 1.52, 0.05], [0.25, 3.8, 1.5, 0.045], [0.7, 3.3, 1.15, 0.08]], { mat: MUSCLE, sides: 4 });
  s.horn([[0.6, 4.6, 1.2, 0.06], [0.3, 4.1, 1.5, 0.04], [0.32, 3.6, 1.45, 0.04], [0.1, 3.15, 1.15, 0.07]], { mat: MUSCLE, sides: 4 });
  s.on({ bone: 'core' }).glow('core', 0, 3.92, 0.98, 0.52, 0.58, 0.42).glow('core', 0.26, 4.24, 1.0, 0.27, 0.27, 0.26).glow('core', -0.27, 3.66, 1.02, 0.28, 0.25, 0.26);

  yield;
  // ---- arms; the right one (screen left) is the mutated one
  for (const [x, n] of [[1, 'L'], [-1, 'R']]) {
    const b = x < 0 ? 1.2 : 1;
    s.on({ bone: 'delt' + n, mat: SKIN, k: 0.26, g: 0 }).ell(2.25 * x, 4.98, 0.08, 0.98 * b, 0.9 * b, 0.95 * b);
    s.on({ bone: 'arm' + n }).cone(2.4 * x, 4.65, 0.02, 2.96 * x, 3.4, -0.08, 0.66 * b, 0.5 * b);
    s.on({ k: 0.09 }).ell(2.5 * x, 4.05, 0.46, 0.42 * b, 0.68, 0.4 * b, { rot: [-0.05, 0, 0.42 * x] }).ell(2.98 * x, 4.15, -0.36, 0.44 * b, 0.72, 0.4 * b, { rot: [0.05, 0, 0.42 * x] });
    s.on({ bone: 'fore' + n, k: 0.2 }).ell(3.0 * x, 3.2, -0.2, 0.48 * b, 0.42 * b, 0.48 * b);
    s.cone(3.04 * x, 3.0, 0.0, 2.84 * x, 1.72, 0.78, 0.64 * b, 0.45 * b);
    s.on({ k: 0.1 }).ell(3.26 * x, 2.62, 0.3, 0.46 * b, 0.78, 0.46 * b, { rot: [-0.53, 0, 0.14 * x] }).ell(2.7 * x, 2.6, 0.5, 0.36 * b, 0.66, 0.36 * b, { rot: [-0.53, 0, 0.1 * x] });
    yield;
    s.on({ bone: 'hand' + n, g: 3 }).at(2.8 * x, 1.18, 1.18, null, () => paw(s, x, b));
    yield;
  }

  // ---- legs: short, thick, torn trousers
  for (const [x, n] of [[1, 'L'], [-1, 'R']]) {
    s.on({ bone: 'leg' + n, mat: CLOTH, k: 0.26, g: 0 }).cone(0.82 * x, 2.25, -0.3, 1.3 * x, 1.45, 0.32, 0.78, 0.58);
    s.on({ bone: 'shin' + n, k: 0.14 }).ell(1.32 * x, 1.36, 0.4, 0.52, 0.42, 0.46);
    s.on({ mat: SKIN, k: 0.12 }).cone(1.32 * x, 1.15, 0.2, 1.34 * x, 0.42, -0.18, 0.44, 0.35).ell(1.36 * x, 0.92, -0.14, 0.42, 0.46, 0.42);
    s.on({ bone: 'foot' + n }).at(1.38 * x, 0, 0.16, null, () => foot(s));
    s.on({ bone: 'shin' + n, mat: CLOTH }).fringe([[1.8 * x, 1.2, 0.2], [1.32 * x, 1.2, 0.72], [0.86 * x, 1.2, 0.2], [1.32 * x, 1.2, -0.24]], 0.5, 9, { closed: true, mid: [1.32 * x, 0.22] });
    yield;
  }

  // ---- head: low and far forward, the skull cracked open
  s.on({ bone: 'chest', mat: SKIN, k: 0.3, g: 0 }).cone(0, 5.3, 0.3, 0, 5.55, 0.95, 0.72, 0.56);
  s.on({ bone: 'head', k: 0.16, g: 2 }).ell(0, 5.84, 1.3, 0.68, 0.62, 0.74).cone(0, 5.4, 1.1, 0, 5.6, 1.3, 0.55, 0.5);
  s.on({ mat: PALE, k: 0.12 }).box(0, 5.42, 1.72, 0.42, 0.24, 0.34, 0.2).both((x) => s.ell(0.48 * x, 5.52, 1.68, 0.24, 0.18, 0.3, { rot: [0, 0.3 * x, 0.25 * x] }));
  s.on({ mat: SKIN, k: 0.07 }).cone(0.68, 6.16, 1.6, 0.1, 5.88, 2.02, 0.17, 0.2).cone(-0.66, 6.06, 1.64, -0.1, 5.86, 2.02, 0.2, 0.2);
  yield;
  s.on({ mat: DARK, k: 0.04 }).ell(0.31, 5.7, 2.02, 0.24, 0.17, 0.24, { rot: [0, 0, 0.3] }).cut().ell(0.31, 5.7, 1.92, 0.3, 0.23, 0.28, { rag: 0.03 }).paint();
  s.ell(-0.3, 5.69, 2.02, 0.2, 0.11, 0.24, { rot: [0, 0, -0.34] }).cut().ell(-0.3, 5.69, 1.92, 0.26, 0.17, 0.28, { rag: 0.03 }).paint();
  s.ell(0, 5.47, 2.1, 0.1, 0.13, 0.16).cut().ell(0, 5.47, 2.05, 0.15, 0.17, 0.16, { rag: 0.02 }).paint();
  s.ell(0, 5.16, 1.7, 0.4, 0.12, 0.5, { rag: 0.02 }).paint().ell(0.56, 5.3, 1.72, 0.24, 0.2, 0.34, { mat: MUSCLE, rag: 0.1 }).paint();
  s.on({ mat: SKIN, k: 0.05 }).ell(0.72, 5.75, 1.1, 0.07, 0.23, 0.18, { rot: [0.2, 0.5, -0.45] }).ell(-0.68, 5.66, 1.1, 0.07, 0.11, 0.12);
  yield;
  s.ell(-0.3, 6.44, 1.32, 0.46, 0.3, 0.5, { k: 0.03 }).cut().ell(-0.3, 6.36, 1.32, 0.54, 0.36, 0.58, { mat: BONE, rag: 0.05, k: 0.03 }).paint().ell(-0.3, 6.34, 1.32, 0.42, 0.26, 0.46, { mat: BRAIN, rag: 0.02, k: 0.03 }).paint();
  s.on({ mat: BRAIN, k: 0.035, g: 1 });
  for (const [x, z, r] of [[-0.46, 1.6, 0.17], [-0.17, 1.63, 0.17], [-0.56, 1.32, 0.18], [-0.3, 1.36, 0.22], [-0.03, 1.36, 0.16], [-0.44, 1.05, 0.18], [-0.15, 1.08, 0.17]]) s.ell(x, 6.27 + r * 0.55, z, r * 1.05, r, r * 1.15);
  yield;
  s.on({ g: 2 });
  s.glow('eyes', 0.3, 5.7, 1.9, 0.18, 0.13, 0.1, { rot: [0, 0.2, 0.3] }).glow('eyes', -0.29, 5.69, 1.9, 0.14, 0.075, 0.09, { rot: [0, -0.2, -0.34] });
  s.on({ mat: THREAD }).cyl(0.28, 5.69, 2.0, 0.055, 0.055, 0.03, 8, { rot: [1.57, 0, 0] }).cyl(-0.27, 5.685, 1.99, 0.045, 0.045, 0.03, 8, { rot: [1.57, 0, 0] }).stitch(0.12, 6.42, 1.7, 0.52, 6.2, 1.62, 4, { w: 0.2 });
  yield;
  for (let i = 0; i < 6; i++) { const u = (i - 2.5) * 0.145, h = [0.24, 0.3, 0.2, 0.31, 0.16, 0.27][i]; s.plate(u, 5.24 - h / 2, 2.02 - Math.abs(i - 2.5) * 0.075, 0.125, h, 0.11, { mat: BONE, bevel: 0.03, rot: [0.1, -(i - 2.5) * 0.12, [0.1, -0.06, 0.05, -0.1, 0.12, -0.08][i]] }); }

  yield;
  // ---- jaw: a heavy underbite, its own surface (it opens)
  s.on({ bone: 'jaw', mat: SKIN, k: 0.14, g: 1 }).both((x) => s.cone(0.58 * x, 5.36, 1.2, 0.5 * x, 4.95, 1.62, 0.17, 0.2));
  s.ell(0, 4.86, 1.66, 0.55, 0.2, 0.5).box(0, 4.84, 2.02, 0.44, 0.19, 0.18, 0.14, { mat: PALE });
  s.ell(0, 5.06, 1.72, 0.4, 0.14, 0.48, { mat: DARK, k: 0.05 }).cut().ell(0, 5.04, 1.7, 0.4, 0.15, 0.42, { mat: DARK, k: 0.04, rag: 0.02 }).paint();
  s.horn([[0.42, 4.92, 2.04, 0.12], [0.47, 5.12, 2.15, 0.1], [0.45, 5.34, 2.12, 0.018]], { mat: BONE }).horn([[-0.4, 4.92, 2.04, 0.13], [-0.47, 5.2, 2.17, 0.11], [-0.44, 5.5, 2.12, 0.018]], { mat: BONE });
  yield;
  for (let i = 0; i < 4; i++) { const h = [0.24, 0.16, 0.27, 0.2][i]; s.plate((i - 1.5) * 0.165, 4.97 + h / 2, 2.12 - Math.abs(i - 1.5) * 0.03, 0.14, h, 0.11, { mat: BONE, bevel: 0.03, rot: [-0.12, 0, [-0.1, 0.08, -0.05, 0.12][i]] }); }
  yield;
  s.on({ mat: GOO, k: 0.03 }).drip(0.25, 5.0, 2.3, 0.44, 0.075).drip(-0.2, 4.98, 2.3, 0.28, 0.06);

  yield;
  // ---- bone spurs, boils, torn flesh
  s.on({ bone: 'armR', mat: BONE });
  for (const [x, y, z, dx, dy, dz, r] of [[-1.75, 5.7, 0.1, -0.15, 1.15, -0.25, 0.25], [-2.45, 5.75, 0.0, -0.55, 0.95, -0.2, 0.22], [-3.05, 5.35, 0.1, -0.85, 0.5, -0.05, 0.19], [-2.5, 5.6, -0.6, -0.4, 0.8, -0.6, 0.2]])
    s.horn([[x, y, z, r], [x + dx * 0.55, y + dy * 0.45, z + dz * 0.4, r * 0.68], [x + dx, y + dy, z + dz, 0.02]]);
  yield;
  s.on({ bone: 'foreR' });
  for (const [x, y, z, dx, dy, dz, r] of [[-3.6, 2.95, 0.2, -0.65, 0.4, 0.1, 0.17], [-3.55, 2.4, 0.5, -0.55, 0.25, 0.2, 0.15], [-3.35, 1.95, 0.85, -0.42, 0.12, 0.2, 0.12], [-3.2, 3.3, -0.55, -0.25, 0.6, -0.55, 0.18]])
    s.horn([[x, y, z, r], [x + dx * 0.55, y + dy * 0.4, z + dz * 0.4, r * 0.66], [x + dx, y + dy, z + dz, 0.02]]);
  yield;
  s.on({ bone: 'chest' });
  for (let i = 0; i < 5; i++) { const y = 6.05 - i * 0.62, z = -1.15 - Math.sin(i * 0.8 + 0.4) * 0.5, l = 0.95 - i * 0.1; s.horn([[0, y, z, 0.24], [0, y + 0.3 * l, z - 0.32 * l, 0.17], [0, y + 0.75 * l, z - 0.62 * l, 0.02]]); }
  yield;
  s.ell(-2.65, 4.7, 0.55, 0.66, 0.85, 0.7, { bone: 'armR', mat: MUSCLE, rag: 0.32, k: 0.05, g: 0 }).paint().ell(-3.1, 2.75, 0.7, 0.55, 0.6, 0.5, { bone: 'foreR', mat: MUSCLE, rag: 0.28, k: 0.05, g: 0 }).paint();
  s.on({ bone: 'chest', mat: SKIN, k: 0.1, g: 0 });
  for (const [x, y, z, r] of [[-1.0, 6.3, 0.0, 0.34], [-1.55, 6.2, -0.3, 0.26], [-0.6, 6.4, -0.6, 0.24], [-1.5, 6.0, 0.55, 0.2]]) s.boil(x, y, z, r);
  yield;
  s.on({ bone: 'deltR' }).boil(-2.3, 5.9, 0.9, 0.24).boil(-2.75, 5.5, 0.85, 0.17);
  yield;
  s.on({ bone: 'chest', mat: GOO }).drip(-1.2, 5.35, 1.3, 0.75, 0.085).drip(-0.3, 3.22, 1.4, 0.55, 0.085).drip(0.3, 3.2, 1.4, 0.34, 0.07);
  yield;
  s.on({ bone: 'armR' }).drip(-2.75, 4.5, 1.2, 0.7, 0.09).drip(-2.35, 4.35, 1.2, 0.42, 0.07).on({ bone: 'foreR' }).drip(-3.15, 2.5, 1.3, 0.5, 0.08);
  yield;
  s.on({ bone: 'chest', mat: CLOTH }).strap([[1.0, 3.0, 1.3], [1.35, 3.9, 1.4], [1.35, 4.9, 1.6], [1.2, 5.9, 0.6], [1.0, 6.4, -0.6], [0.8, 5.4, -2.0], [0.7, 3.6, -1.4]], 0.42, 0.07);
  yield;
  s.strap([[1.02, 3.1, 1.3], [1.12, 3.35, 1.35]], 0.56, 0.1, { mat: STEEL });

  yield;
  // ---- the car: door on the forearm, bonnet on the shoulder, bumper as a belt, hubcap on the knee
  s.on({ bone: 'plate1' }).at(3.28, 2.4, 1.18, [-0.42, 0.32, 0.1], () => {
    s.plate(0, -0.2, 0, 1.75, 1.05, 0.2, { mat: PAINT, bevel: 0.07 }).plate(0, -0.62, 0.06, 1.6, 0.16, 0.16, { mat: RUST });
    s.plate(-0.78, 0.68, 0, 0.13, 0.78, 0.13, { mat: PAINT }).plate(0.62, 0.66, 0, 0.13, 0.86, 0.13, { mat: PAINT, rot: [0, 0, 0.3] }).plate(-0.13, 1.06, 0, 1.36, 0.13, 0.13, { mat: PAINT });
    s.plate(-0.4, 0.55, 0, 0.5, 0.5, 0.05, { mat: GLASS, rot: [0, 0, 0.5] }).plate(0.45, 0.12, 0.13, 0.36, 0.1, 0.1, { mat: STEEL }).plate(-0.45, -0.25, 0.11, 0.42, 0.3, 0.03, { mat: RUST, rot: [0, 0, 0.3] });
  });
  yield;
  s.on({ bone: 'plate2' }).at(2.42, 5.72, 0.32, [0.55, 0.25, -0.5], () => {
    s.plate(-0.42, 0, 0, 0.9, 0.16, 1.5, { mat: PAINT, bevel: 0.06, rot: [0, 0, 0.22] }).plate(0.45, 0, 0, 0.95, 0.16, 1.4, { mat: PAINT, bevel: 0.06, rot: [0, 0, -0.32] });
    s.plate(0.45, 0.1, 0.25, 0.4, 0.05, 0.4, { mat: RUST, rot: [0, 0.4, -0.32] }).cyl(-0.45, 0.0, 0.78, 0.2, 0.2, 0.18, 10, { mat: STEEL, rot: [1.57, 0, 0] }).cyl(0.5, -0.05, 0.72, 0.19, 0.19, 0.18, 10, { mat: GLASS, rot: [1.57, 0, 0] });
  });
  s.on({ bone: 'plate3' }).at(0, 2.35, 0.72, [0.12, 0, 0], () => {
    s.plate(0, 0, 0, 1.7, 0.3, 0.2, { mat: STEEL, bevel: 0.08 }).both((x) => s.plate(1.05 * x, 0, -0.18, 0.55, 0.28, 0.2, { mat: STEEL, bevel: 0.07, rot: [0, 0.75 * x, 0] })).plate(0.05, -0.02, 0.12, 0.62, 0.22, 0.05, { mat: BONE, rot: [0, 0, -0.12] });
  });
  s.on({ bone: 'plate4' }).at(-1.34, 1.42, 0.86, [-0.15, -0.1, 0], () => {
    s.cyl(0, 0, 0, 0.42, 0.46, 0.14, 12, { mat: STEEL, rot: [1.57, 0, 0] }).cyl(0, 0, 0.09, 0.16, 0.2, 0.1, 8, { mat: STEEL, rot: [1.57, 0, 0] });
  });
  return { sc: s, cells: { 0: 0.17, 1: 0.09, 2: 0.08, 3: 0.12 } };
}

export const FORMS = { hulk };

export const ACTS = {
  hulk: {
    /** Drops out of the haze on both fists, unfolds out of the dust — shoulders first, head last —, roars into the camera, stomps to his place. */
    enter: {
      plant: .55, from: -26,
      y: '0 13 .1 13.6 .55 0a', z: '0 -21 .55 0 1.75 0', lift: '0 .5 .4 .7 .55 0a', footR: '0 -.9 .55 -.5', footL: '0 -.4 .55 .3',
      tip: '0 .2 .55 0', squash: '0 -.08 .55 -.1 .6 .17d .7 .1 .86 -.03 1 0', down: '0 -.1 .55 .2 .61 .95d .74 .85 .95 .05o 1 .25 1.1 .1 1.6 .15 1.8 .3 2.4 0',
      lean: '0 -.35 .4 -.4 .62 .7 .74 .66 .93 -.2 1.02 -.2 1.13 .34o 1.6 .3 1.9 .05 2.4 0', chest: '0 -.3 .4 -.35 .55 .3a .6 .4 .76 .34 .96 -.3 1.03 -.34 1.14 .2o 1.9 0a 2.4 0', twist: '0 0 .8 0 .9 .1 1 0',
      arms: '0 2.5 .4 2.8 .55 1.1a .76 1 .95 -.1 1.03 -.3 1.15 .5o 1.6 .5 1.9 .1 2.4 0', out: '0 .1 .4 -.2 .55 -.6a .7 -.7 .84 -.1 .95 .5 1.1 .95o 1.6 .9 2.4 0', bend: '0 .5 .4 .4 .55 .1a .8 .5d 1 .9 1.2 .5 1.5 .6 2.4 0', hand: '0 -.3 .55 .3a .9 0 1 .3 1.15 -.5 1.5 -.4 2.4 0',
      nod: '0 .3 .5 .2 .55 0 .63 .5 .84 .7 1.04 -.4d 1.1 -.3o 1.6 -.3 1.9 .15 2.4 0', neck: '0 0 1.03 -.2 1.14 .7o 1.6 .8 1.9 0', jaw: '0 .5 .5 .6 .57 0a .9 0 1.03 .3 1.1 .8d 1.6 .7 1.8 .1 2.4 0',
      shake: '0 0 .56 0 .6 .5 .7 0 1.07 0 1.14 1 1.55 1 1.75 0', eyes: '0 .6 .5 .6 .56 -1h .84 -1 .92 2.2d 1.1 1.2 1.6 1 2 0', core: '0 .5 .56 -.7h .86 -.7 1 1 1.14 -.2 2 0', gait: '0 0 1.75 0 1.85 1',
      marks: [[.55, 'land', 5.2], [1.02, 'roar'], [1.13, 'spew', 2], [1.26, 'spew', 2], [1.42, 'spew', 1]],
    },
    calm: { from: -23, home: '0 0 2.28 0 2.38 1' },
  },
};
