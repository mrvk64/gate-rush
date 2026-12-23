// js/form_colossus.js — GATE RUSH: COLOSSUS (first on level 15): the zombie who woke up under a collapsed building and wears it.
import { Sculpt } from './bosskit.js';
import { mats, foot, SKIN, PALE, MUSCLE, BONE, CLOTH, DARK, GOO, RUST, STEEL, THREAD } from './bossforms.js';
import { C, MARKS } from './bossacts.js';
import { PALETTE } from './data.js';

const CONC = 13, BRICK = 14, ROAD = 15, EARTH = 16;

export function* colossus() {
  const s = new Sculpt(mats({
    [SKIN]: { c: 0x687F6E, c2: 0x9CAE90 }, [PALE]: { c: 0xA8B8A0, c2: 0xCED6B8 }, [BONE]: { c: 0xF4ECCC, c2: 0xDCCCA0, g: 0.15 }, [CLOTH]: { c: 0x54463C, c2: 0x74614F }, [RUST]: { c: 0x85583E, c2: 0xB07C54, f: 1 },
  }, { c: 0xCFC6B4, c2: 0xA39A8A, r: 0.95, f: 1 }, { c: 0x8A5040, c2: 0xA86E58, r: 0.95, f: 1 }, { c: 0x4E4A44, r: 2, f: 1 }, { c: 0x1C130E, r: 2, f: 1 }));
  /** A bent reinforcing bar through the points p. */
  const bar = (...p) => s.horn(p.map((q) => [...q, 0.09]), { mat: RUST, root: 0 });

  s.bone('torso', null, 0, 2.9, -0.2).bone('chest', 'torso', 0, 3.5, -0.1).bone('head', 'chest', 0, 5.35, 0.75).bone('jaw', 'head', 0, 5.5, 1.1).bone('core', 'chest', 0, 4, 0.95);
  s.both((x, n) => {
    s.bone('arm' + n, 'chest', 2 * x, 5.1, 0).bone('delt' + n, 'chest', 2 * x, 5.1, 0, 'arm' + n).bone('fore' + n, 'arm' + n, 2.75 * x, 3.6, -0.15).bone('hand' + n, 'fore' + n, 3 * x, 2.6, 0.5);
    s.bone('leg' + n, null, 0.8 * x, 2.8, -0.25).bone('shin' + n, 'leg' + n, 1.1 * x, 1.6, 0.1).bone('foot' + n, 'shin' + n, 1.15 * x, 0.4, -0.2);
  });
  s.bone('plate1', 'deltR', -2.2, 6, 0.3).bone('plate2', 'deltL', 2.2, 6, 0.3).bone('sash', 'plate2', 1.6, 6.4, 0.7).bone('plate3', 'chest', 0, 5, 0.7).bone('plate4', 'legL', 1, 2.1, 0.6).bone('chain1', 'foreR', -3.7, 3.3, 0.35).bone('chain2', 'handL', 3.1, 1.8, 1);

  // ---- trunk, the hole for the heart
  s.on({ bone: 'torso', mat: CLOTH, k: 0.3, g: 0 }).ell(0, 2.7, -0.2, 1.1, 0.55, 0.85);
  s.on({ mat: PALE }).ell(0, 3.25, 0.2, 1, 0.7, 0.7);
  s.on({ bone: 'chest', mat: SKIN, k: 0.4 }).ell(0, 4.2, 0, 1.45, 1.1, 1).ell(0, 5.2, -0.45, 1.5, 0.75, 0.9);
  s.both((x) => s.cone(1.6 * x, 5.3, -0.2, 0.35 * x, 5.5, 0.3, 0.55, 0.5).cone(1.5 * x, 4.6, -0.4, x, 3.2, -0.4, 0.55, 0.3, { k: 0.14 }).ell(1.1 * x, 4.2, 0.6, 0.5, 0.9, 0.4, { k: 0.14 }));
  s.on({ mat: DARK, k: 0.1 }).ell(0, 4, 1.45, 0.74, 0.78, 0.9).cut().ell(0, 4, 1, 1.5, 1.4, 0.9, { mat: MUSCLE, rag: 0.3 }).paint().ell(0, 4, 1, 1, 1, 0.7).paint();
  yield;
  // a cracked slab around it; the bars he pushed apart
  s.on({ mat: CONC, g: 3, k: 0.02 }).box(0, 3.95, 1, 1.25, 1.08, 0.22, 0.04, { rot: [0, 0, 0.1] });
  for (const [x, y, a, b, r] of [[0, 4, 0.62, 0.64, 0.35], [0, 4, 0.58, 0.66, 1.1], [1.3, 5, 0.5, 0.35, -0.7], [-1.35, 2.95, 0.5, 0.35, -0.8], [0.9, 4.4, 0.6, 0.06, 0.4], [-0.9, 3.6, 0.6, 0.06, 0.6]]) s.box(x, y, 1.3, a, b, 1, 0.02, { rot: [0, 0, r] }).cut();
  s.both((x) => { for (const q of [-1, 1]) for (const u of [0.28, 0.6]) bar([u * x, 4 + q * 0.9, 1.1], [u * 1.1 * x, 4 + q * 0.62, 1.5], [u * 1.5 * x, 4 + q * 0.36, 1.7]); });
  s.on({ bone: 'core' }).glow('core', 0, 3.95, 0.95, 0.5, 0.52, 0.42, { seg: 14 }).glow('core', 0.2, 4.25, 1, 0.3, 0.3, 0.3);
  yield;

  // ---- arms, raw shoulders with stubs of bars, swollen around the slabs; the right one (screen left) drags the stone fist
  s.both((x, n) => {
    const b = x < 0 ? 1.25 : 1.15;
    s.on({ bone: 'delt' + n, mat: SKIN, k: 0.26, g: 0 }).ell(2.1 * x, 4.95, 0, 0.78 * b, 0.72 * b, 0.78 * b).ell(1.6 * x, 4.85, 0.5, 0.6, 0.45, 0.45, { k: 0.16, rot: [0, 0, 0.5 * x] }).ell(2.6 * x, 4.85, 0.5, 0.45, 0.7, 0.45, { k: 0.16 }).ell(2.1 * x, 5.5, 0.4, 0.95, 0.5, 0.8, { mat: MUSCLE, rag: 0.3, k: 0.05 }).paint();
    for (let i = 0; i < 3; i++) bar([(1.5 + i * 0.5) * x, 5.3, -0.1], [(1.5 + i * 0.6) * x, 5.9 - i * 0.1, -0.2], [(1.4 + i * 0.8) * x, 6.3 - i * 0.2, -0.1]);
    s.on({ bone: 'arm' + n }).cone(2.25 * x, 4.7, 0, 2.7 * x, 3.7, -0.15, 0.56 * b, 0.42 * b).ell(2.4 * x, 4.2, 0.4, 0.36 * b, 0.62, 0.34 * b, { k: 0.09, rot: [0, 0, 0.42 * x] });
    s.on({ bone: 'fore' + n, k: 0.2 }).ell(2.75 * x, 3.55, -0.2, 0.46 * b, 0.42 * b, 0.46 * b).cone(2.8 * x, 3.4, 0, 3 * x, 2.6, 0.55, 0.56 * b, 0.42 * b).ell(3 * x, 3.2, 0.15, 0.4 * b, 0.62, 0.42 * b, { k: 0.09, rot: [-0.6, 0, 0.14 * x] });
    s.ring(2.95 * x, b * 3.5 - 1.1, 0.35, 0.53 * b, 0.13, { mat: STEEL, rot: [1, 0.1 * x, 0], sides: 4, seg: 10 });
  });
  s.on({ bone: 'armL' }).ell(2.7, 4.15, 0.6, 0.5, 0.45, 0.45, { mat: MUSCLE, rag: 0.3, k: 0.05 }).paint();
  bar([2.5, 4.2, 0.4], [2.65, 4.25, 1], [2.95, 4.55, 1.25]);
  // the fist that holds the chain
  s.on({ bone: 'handL', g: 3, k: 0.05 }).at(3.08, 2.25, 0.9, [-0.25, -0.2, 0], () => {
    s.box(0, 0, 0, 0.48, 0.48, 0.42, 0.22);
    for (let i = 0; i < 4; i++) s.cone(0.42, 0.36 - i * 0.25, 0.32, -0.25, 0.36 - i * 0.25, 0.48, 0.15, 0.16);
    s.cone(-0.38, 0.35, 0.25, 0.1, 0.5, 0.55, 0.17, 0.14);
  }, 1.15);
  // the stone fist: a boulder, three chipped fingers, a thumb; flesh runs over its top
  s.on({ bone: 'handR', mat: CONC, g: 4, k: 0.02 }).at(-2.92, 1.62, 0.62, [-0.1, 0.12, 0.08], () => {
    s.rock(0, 0.2, -0.05, 1.15, 0.95, 0.85, 3, { detail: 1 }).rock(0.8, -0.4, 1.05, 0.33, 0.62, 0.33, 9, { detail: 1, rot: [0, 0, 0.75] }).box(-0.05, -0.28, 0.75, 1.02, 0.76, 0.33, 0.05, { rot: [-0.1, 0, 0] });
    for (const x of [-0.4, 0.28]) s.box(x, -0.4, 0.9, 0.075, 1.2, 0.6, 0.02, { rot: [0, 0, x * -0.25] }).cut();
    s.box(-0.6, -0.2, 1.12, 1.05, 0.13, 0.13, 0.02, { rot: [0.785, 0, 0] }).cut();
    bar([-0.8, 0.6, 0], [-1.1, 0.8, 0], [-1.2, 1.1, 0]);
  });
  s.on({ mat: SKIN, g: 0, k: 0.15 }).ell(-2.95, 2.5, 0.6, 0.95, 0.4, 0.8).ell(-3.4, 2.3, 1.1, 0.4, 0.4, 0.35).ell(-2.6, 2.3, 1.1, 0.4, 0.4, 0.35);
  yield;

  // ---- legs: torn trousers, one foot stuck in a piece of foundation
  s.both((x, n) => s.at(1.1 * x, 0, 0, null, () => {
    s.on({ bone: 'leg' + n, mat: CLOTH, k: 0.26, g: 0 }).cone(-0.3 * x, 2.6, -0.2, 0, 1.6, 0.1, 0.7, 0.52);
    s.on({ bone: 'shin' + n, k: 0.12 }).ell(0, 1.55, 0.25, 0.48, 0.4, 0.44).fringe([[0.48, 1.4, 0], [0, 1.4, 0.55], [-0.48, 1.4, 0], [0, 1.4, -0.4]], 0.5, 9, { closed: true });
    s.on({ mat: SKIN }).cone(0, 1.3, 0, 0, 0.4, -0.15, 0.42, 0.34).ell(0, 0.95, -0.1, 0.4, 0.45, 0.4).on({ bone: 'foot' + n });
    if (x > 0) s.rock(0.1, 0.45, 0.15, 0.74, 0.56, 0.9, 2, { mat: CONC, detail: 1 }); else foot(s);
  }));
  yield;

  // ---- a neck, dark as the throat behind the open jaw; the head, tired and tilted: half flesh, half concrete (around the eyes: y 5.8, z 1.98)
  s.on({ bone: 'chest', mat: DARK, k: 0.3, g: 0 }).cone(0, 5.2, 0.2, 0, 5.5, 0.85, 0.62, 0.48);
  s.at(0, 5.8, 1.98, [0, 0, 0.08], () => {
    s.on({ bone: 'head', mat: SKIN, k: 0.14, g: 2 }).ell(0, 0.32, -0.86, 0.62, 0.5, 0.66).on({ mat: PALE }).box(0, 0, -0.48, 0.45, 0.4, 0.36, 0.2).box(0, -0.3, -0.28, 0.34, 0.15, 0.27, 0.13);
    s.on({ k: 0.08 }).both((x) => s.ell(0.45 * x, -0.1, -0.34, 0.2, 0.13, 0.28).cone(0, -0.34, 0, 0.36 * x, -0.5, -0.14, 0.1, 0.09).cone(0.13 * x, -0.16, 0.06, 0.42 * x, -0.5, -0.12, 0.06, 0.07, { k: 0.04 })).ell(0.6, -0.4, -0.16, 0.17, 0.2, 0.28).cut();   // cheekbones, sagging lip and folds, a hollow cheek
    s.on({ k: 0.06 }).cone(0, 0.1, 0, 0.05, -0.2, 0.18, 0.09, 0.14).on({ mat: SKIN, k: 0.1 }).cone(0.6, 0.34, -0.38, 0.1, 0.18, 0, 0.12, 0.18).ell(0.64, 0, -0.88, 0.07, 0.2, 0.16, { rot: [0.2, 0.5, -0.35] });   // nose, brow, ear
    s.on({ mat: CONC, k: 0.02 }).box(-0.38, 0.43, -0.28, 0.46, 0.32, 0.26, 0.04, { rot: [-0.3, -0.35, -0.24] }).box(-0.62, -0.02, -0.42, 0.14, 0.46, 0.3, 0.04, { rot: [0, -0.35, 0.1] });
    bar([-0.6, 0.6, -0.4], [-0.68, 0.95, -0.45], [-0.45, 1.15, -0.45]);
    s.on({ mat: DARK, k: 0.04 });
    for (const [x, a, b] of [[0.31, 0.26, 0.2], [-0.31, 0.17, 0.12]]) s.ell(x, 0, 0.12, a, b, 0.26).cut().ell(x, 0, 0, a + 0.06, b + 0.07, 0.28, { rag: 0.03 }).paint().glow('eyes', x, 0, 0, a - 0.05, b - 0.03, 0.1).cyl(x * 0.9, -0.02, 0.1, a * 0.22, a * 0.22, 0.03, 8, { mat: THREAD, rot: [1.57, 0, 0] });
    s.ell(0, -0.52, -0.23, 0.38, 0.13, 0.5, { rag: 0.02 }).paint();
    s.on({ g: 1, mat: SKIN, k: 0.05 }).ell(0.31, 0.14, 0, 0.27, 0.12, 0.2, { rot: [0, 0.1, -0.1] }).ell(0.31, -0.2, 0, 0.2, 0.06, 0.1);   // a heavy lid, a bag
    s.on({ mat: BONE }); for (const [u, h] of [[-0.24, 0.24], [0, 0.32], [0.25, 0.22]]) s.plate(u, -0.4 - h / 2, 0.07 - u * u, 0.2, h, 0.14, { rot: [0, -u, u * 0.3] });
    s.on({ bone: 'jaw', mat: SKIN, k: 0.14 }).both((x) => s.cone(0.5 * x, -0.3, -0.83, 0.4 * x, -0.75, -0.42, 0.13, 0.16));
    s.ell(0, -0.86, -0.38, 0.44, 0.16, 0.46).box(0, -0.87, -0.08, 0.34, 0.19, 0.17, 0.14, { mat: PALE });
    s.on({ mat: DARK, k: 0.05 }).ell(0, -0.68, -0.34, 0.33, 0.13, 0.44).cut().ell(0, -0.68, -0.34, 0.35, 0.15, 0.4).paint();
    s.on({ mat: BONE }); for (const [u, h] of [[-0.12, 0.24], [0.13, 0.17]]) s.plate(u, h / 2 - 0.74, 0.02, 0.2, h, 0.14, { rot: [-0.1, 0, u] });
  });
  s.on({ bone: 'head', g: 2 }).stitch(-0.04, 6.42, 1.8, -0.06, 6.06, 2, 3, { mat: RUST, w: 0.36 }).on({ bone: 'jaw', mat: GOO, g: 1 }).drip(0.2, 5.05, 2.2, 0.4, 0.07).drip(-0.2, 5.05, 2.2, 0.25, 0.05);
  yield;

  // ---- plates 1 and 2: two pieces of a house, bricks under the concrete, flesh climbing up; the left one (screen right) has the window
  s.both((x) => s.on({ bone: x < 0 ? 'plate1' : 'plate2', mat: CONC, g: 4, k: 0.02 }).at(2.2 * x, 6.2, 0.3, [-0.1, -0.12 * x, -0.1 * x], () => {
    s.box(0, 0, 0, 1.05, 1.4, 0.45, 0.05);
    for (const [u, v, w, a, b, c, r] of x < 0 ? [[1, 1.3, 0, 0.75, 0.5, 1, 0.7], [-0.55, 1.65, 0, 0.35, 0.35, 1, 0.6], [-0.3, -0.1, 0.55, 0.55, 0.42, 0.25, 0.35]] : [[-0.05, 0.25, 0, 0.5, 0.58, 1, 0], [1.25, 0.2, 0, 0.42, 2, 1, -0.08], [-0.9, 1.7, 0, 0.5, 0.4, 1, 0.5]]) s.box(u, v, w, a, b, c, 0.02, { rot: [0, 0, r] }).cut();
    s.on({ mat: SKIN, k: 0.06 }).cone(-0.75, -1.4, 0.35, -0.9, 0.6, 0.44, 0.27, 0.08).cone(0.2, -1.4, 0.35, 0.75, 0.1, 0.42, 0.25, 0.08).cone(0.3, -1.1, 0.35, 0.1, -0.5, 0.42, 0.2, 0.08);
    for (let i = 0; i < 32; i++) if (x < 0 || (i & 3) > 2) s.cyl(-0.7 + (i & 3) * 0.48 + (i & 4) * 0.05, -1 + (i >> 2) * 0.29, 0.18, 0.31, 0.31, 0.25, 4, { mat: BRICK, rot: [0, 0.785, 0] });
    if (x > 0) for (const [y, w, h, d] of [[0.25, 0.12, 1.3, 0.14], [0.3, 1.2, 0.12, 0.14], [-0.38, 1.35, 0.15, 0.4]]) s.plate(-0.05, y, 0.4, w, h, d, { mat: BONE, bone: d < 0.2 && 'sash' });
    else bar([-1, 0.6, 0.1], [-1.6, 0.85, 0.1], [-1.8, 1.3, 0.1]);
    bar([0.8 * x, 1.1, 0], [x, 1.5, 0], [1.45 * x, 1.6, -0.1], [1.6 * x, 2, -0.1]); bar([0.1 * x, 1.2, 0], [0.25 * x, 1.6, 0], [0.05 * x, 1.9, 0]); bar([-0.6 * x, 0.9, 0.1], [-0.7 * x, 1.5, 0.1], [-1.1 * x, 1.7, 0.1]);
  }));
  yield;
  // ---- plate 3: the slab his head came through; plate 4: a slab on the thigh
  s.on({ bone: 'plate3', mat: CONC, g: 5, k: 0.02 }).box(0, 5.1, 0.4, 1.2, 0.16, 0.8, 0.04, { rot: [0.3, 0.1, 0] }).box(0, 5.1, 0.4, 1.2, 0.16, 0.8, 0.04, { rot: [0.3, 0.75, 0] }).ell(0, 5.3, 0.95, 0.62, 1.5, 0.66).cut();
  s.on({ bone: 'plate4' }).box(1.05, 2.15, 0.7, 0.55, 0.7, 0.16, 0.04, { rot: [-0.1, 0.1, -0.1] }).box(1.6, 2.9, 0.7, 0.4, 0.3, 1, 0.02, { rot: [0, 0, -0.6] }).cut();
  s.on({ bone: 'chest', mat: GOO, g: 3 }).drip(-0.25, 3.32, 1.3, 0.55, 0.08).drip(0.2, 3.32, 1.3, 0.35, 0.08).on({ bone: 'armL', g: 0 }).drip(2.6, 4.05, 1.1, 0.55, 0.09).on({ bone: 'deltR' }).drip(-2.1, 5, 1, 0.45, 0.09);

  // ---- chains and the wrecking ball
  s.on({ mat: STEEL });
  for (const [bone, x, y, z] of [['chain1', -3.8, 3.2, 0.35], ['chain2', 3.1, 1.62, 1]]) for (let i = 0; i < 3; i++) s.ring(x, y - i * 0.28, z, 0.17, 0.055, { bone, rot: [0, i * 1.57, 0], sides: 4, seg: 8 });
  s.ell(3.1, 0.6, 1, 0.5, 0.5, 0.5, { bone: 'chain2', g: 4 });

  // ---- only in his acts: the road he breaks open, a bank of earth with slabs on it; the fingers of the stone fist
  s.bone('propHole', null, 0, 0, 0).bone('propHand', 'handR', -2.95, 1.3, 0.55);
  s.on({ bone: 'propHole', mat: CONC }).cyl(0, 0.2, 0, 2.6, 3.9, 0.6, 9, { mat: EARTH });
  for (let i = 0; i < 8; i++) { const w = i * 0.785 + 0.4, l = 1.2 - 0.3 * Math.sin(w) + i % 3 * 0.12; s.at(3 * Math.cos(w), 0.6 * l, 2.9 * Math.sin(w), [0, -w, -0.6], () => s.cyl(0, 0, 0, l, l * 0.8, 0.3, 5).cyl(0, 0.2, 0, l, l, 0.14, 5, { mat: ROAD })); }
  s.on({ bone: 'propHand' });
  for (let i = 0; i < 4; i++) { const u = (i - 1.5) * 0.5, f = u * 0.55; s.rock(-2.95 + u * 1.2, 0.62, 0.5, 0.29, 0.6, 0.31, i, { rot: [0, 0, f] }).rock(-2.95 + u * 1.55, 0, 0.36, 0.25, 0.56, 0.27, i + 5, { rot: [0.3, 0, f] }); }
  s.rock(-1.75, 1.25, 0.2, 0.3, 0.7, 0.3, 4, { rot: [0.2, 0, 0.9] }).rock(-2.92, 1.8, 0.55, 1.05, 0.84, 0.74, 3, { detail: 1 });   // … and a palm: it flies when he bursts
  return { sc: s, cells: { 0: 0.18, 1: 0.09, 2: 0.085, 3: 0.125, 4: 0.17, 5: 0.16 }, anim: (by, a, p) => {
    by.chain2.rotation.set(2.2 * a.raise, 0, 0.7 * a.raise + 0.15 * Math.sin(a.t * 3));   // over his raised fist the ball hangs out to the side
    if (a.loose) return;
    const h = by.propHole, u = p[C.o1], q = p[C.o3] * Math.sin(a.t * 38), w = p[C.o6], k = Math.min(w, 1), L = by.armL.rotation, R = by.armR.rotation;
    h.scale.set(u && 1, u, u && 1); h.position.set(-p[C.x], -p[C.y], 0);   // the bank stays in the road while he comes out of it
    by.propHand.scale.setScalar(p[C.o2]); by.propHand.rotation.x = 2 * p[C.o2] - 2;
    by.plate1.rotation.x = by.plate2.rotation.x = p[C.o4]; by.sash.rotation.y = 1.5 * q;   // the walls lie on his back until he stands; the window swings
    by.chest.rotation.y += 0.55 * q; by.head.rotation.y -= q; by.head.rotation.z += 0.3 * q;   // like a wet dog
    by.armR.position.y = 1.6 + 0.8 * u * p[C.x];                           // (1.6: its place) the arm that reaches up is longer, or a shoulder would come through the road beside the hole
    L.x += (0.6 - L.x) * k; L.z += 1.6 * w; R.x += (0.6 - R.x) * k; R.z -= w * w;   // both fists up (1.6), then over the rim, elbows high (1): so he heaves himself out
    R.y = p[C.o5] - w;                                                     // the stone fist swings to his chest like a door
  } };
}

export const FORMS = { colossus };

// what comes off his shoulders (64 + a hex: a colour of its own, fxmaterials.js PACKED_COLOR; below, 9 is its white)
const CHIP = { vx: 0, vy: 6, vz: 2, size: 0.5, spread: 3, colorIdx: 64 + 0x9A5A48 }, DUST = { vx: 0, vy: 1, vz: 2, spread: 3, size: 1 };

export const ACTS = {
  colossus: {
    marks: {
      /** Something below knocks, breaks through: road and dust fly where the hole is. */
      dig(fx, g, u, r, n) { fx.shock(0, g.z, r); fx.addTrauma(r * 0.1); if (n) fx.shards(0, 0.6, g.z, n, PALETTE.road.asphalt); },
      /** Bricks and dust off his shoulders, down to the elbows (k: only off the one over the foot he sets down). */
      rain(fx, g, u, n, b, sys, k) {
        if (!k) fx.sound('armour', g.x, g.z, 0.8);
        for (let s = -3; s < 4; s++) if (s && s * k >= 0) {
          const x = g.x + s * 1.1, y = g.y + 6.5 - s * s * 0.3;
          CHIP.vx = DUST.vx = s; fx.emit('chip', x, y, g.z + 0.5, n, CHIP); fx.emit('dust', x, y, g.z + 1.5, n, DUST);
        }
      },
      /** n bits of stone burst out of him at height y; many: out of both fists too. */
      chips(fx, g, u, y, n) {
        for (let s = -1; s < 2; s++) if (!s || n > 9) fx.shards(g.x + s * 3, y, g.z + 1.5, n, 0xB8B2A6);
        fx.sound('landing', g.x, g.z, 0.8, 1.2);
      },
      /** The statue breaks into pieces: the walls he lost in phase 2 are on him once more and fly, and so does the stone hand (keep). */
      crumble(fx, g, u, k, b, sys) {
        const R = u.rig, S = R.sculpt;
        S.whole(); S.pose(u.show.p, u.show.trail, 0, 0); R.plateDetached.fill(0); R.platesGone = false;
        MARKS.burst(fx, g, u, 1, b, sys);
        S.kept.from.x *= S.side;                                             // across from the head: if that goes to the left, off the other arm
      },
      /** The head sneezes: dust, and a little of what else was in there. */
      achoo(fx, g, u, a, b, sys) {
        const e = u.rig.sculpt.by.head.matrixWorld.elements, x = e[12], s = x < 0 ? 1 : -1;
        fx.emit('dust', x + s * 0.6, e[13] + 0.3, e[14] + 1.2, 24, { vx: s * 2, vy: 1.5, vz: sys.ctx.world.roadSpeed, spread: 6, size: 1.1, colorIdx: 9 }); fx.goo(x + s, e[13], e[14] + 1, 6, 6, s, 0.4); fx.sound('sneeze', x, e[14]);
      },
    },
    /**
     * Older than the road: it heaves and cracks, a stone fist breaks through and opens; tired eyes over the slabs, a sigh; he heaves himself out, the walls
     * snap up on his shoulders; he shakes himself like a wet dog and roars. (o1 the hole, o2 the open hand, o3 the shaking, o4 the walls, o5 the fist swung in, o6 the arms over the rim)
     */
    enter: {
      from: -27, roarAt: 1.5,
      o1: '0 0 .09 0 .13 .3d .21 .14a .27 .5d .31 .35a .36 1.1d .5 1 1.74 1 2 0', o2: '0 0 .44 0 .54 1o .66 1 .72 0', o3: '0 0 1.2 0 1.24 1 1.4 1 1.47 0', o4: '0 -1.9 1.06 -1.9 1.16 0o',
      x: '0 2.5 .58 2.5 .74 0', y: '0 -12 .29 -12 .36 -7.1d .44 -7.4 .7 -7.4 .85 -3.2d .95 -3.5 1.1 0a', z: '0 0', feet: '0 0', lift: '0 0',
      armR: '0 3.1 .59 3.1 .67 2.7a .76 3 .85 1.2 .95 1.2 1.1 .3a 1.4 0 1.5 .7o 1.78 .5 2.4 0', hand: '0 -.9 .58 -.9 .7 0 .76 -.4 .82 -1.1 1 -1.1 1.14 -.4 2.4 0a',
      bend: '0 .3 .68 .3 .75 .8 .82 1.35 1 1.35 1.1 .7o 1.6 .6 2.4 0',
      o6: '0 0 .76 0 .77 1.6h .81 1.05 .86 .9 .92 1.05 1.1 0',
      armL: '0 -.5 .76 -.5 .8 1 1 1 1.14 .7o 1.6 .6 2.4 0',
      down: '0 0 1.08 0 1.15 .8d 1.4 .15 1.48 .3o 2.4 0', lean: '0 0 .66 0 .95 .3 1.24 .25 1.42 -.1 1.5 .3o 1.78 .2 2.4 0',
      nod: '0 .5 .74 .5 .86 -.3 .95 -.2 1.12 .4 1.42 .3 1.5 -.4o 1.78 -.3 2 0', jaw: '0 0 1.14 0 1.2 .3 1.4 .2 1.5 1.1d 1.75 1 1.9 .1 2.4 0',
      cam: '0 0 .33 1 1.76 1 2.4 0', ch: '0 17 .33 7.5 .62 7.5 1.1 13 1.78 11 2.4 15', cl: '0 5 .33 1.9 .62 1.9 1.1 3 1.5 2.75 2.4 3',
      marks: [[.1, 'dig', 1.2], [.22, 'dig', 1.8], [.33, 'dig', 3, 14], [.8, 'dig', 2.2], [1.1, 'dig', 4, 12], [1.12, 'rain', 3], [1.26, 'rain', 3], [1.33, 'rain', 3], [1.4, 'rain', 3], [1.48, 'roar'], [1.52, 'spew', 2]],
    },
    /** Beats his chest with the stone fist, three times, the last one hardest; the heart flares up each time. */
    rage: {
      armR: '0 0 .14 .4 1 .4 1.3 0', outR: '0 0', bend: '0 0 .14 .8 1 .8 1.3 0', o5: '0 0 .14 -.6d .25 1.5a .33 0 .41 1.5a .49 0 .57 1.5a .61 1.4 .7 -.4d .95 -.4 1.3 0', core: '0 0 .25 2a .33 .3 .41 2a .49 .3 .57 2.6a 1.3 .3',
      marks: [[.25, 'beat'], [.25, 'chips', 4, 5], [.41, 'chips', 4, 5], [.5, 'step', 1, 2.2], [.57, 'chips', 4, 7], [.72, 'step', -1, 2.4]],
    },
    /** Bricks hop off his shoulder at every step. */
    furyMarks: [[0, 'rain', 1]],
    /** Turns to stone from the feet up, sees it reach his hands, is a statue with wide eyes; cracks, gives way, bursts. The head rolls out of the rubble, breathes in and sneezes the stone off itself; it blows over the hand that stood there. */
    die: {
      stone: '0 0 .1 0 .34 2.8 .5 3.2 .8 8.8 2.43 8.8 2.5 4.5', still: '0 0 .6 0 .85 1', shake: '0 0 .06 .6 .5 .4 .85 0 1 0 1.2 1.5', belly: '0 0', puff: '0 0', sunk: '0 0',
      arms: '0 0 .1 1.2d .25 .3 .42 1.1', out: '0 0 .1 .9 .25 .3 .42 .3', bend: '0 0 .25 .3 .42 1.6', nod: '0 0 .1 -.5d .3 .6 .5 .5 .64 -.5o', look: '0 0 .36 0 .45 .5 .56 -.4 .66 0',
      jaw: '0 0 .1 .6d .3 .1 .6 .1 .68 1.1o 2.2 .2 2.4 1.1 2.46 0a 2.56 .4', eyes: '0 0 .5 0 .66 1.4 .86 -1 2.42 -1 2.47 1.6h 2.78 -1h', core: '0 0 .35 0 .8 -1', glow: '0 0 1 0 1.2 .35a 1.34 .45 1.35 0h', y: '0 0 1.2 0 1.37 -3a',
      keep: 'propHand', ky: '1.34 0 1.55 .4d 1.95 -1a 2.05 -.9d 2.15 -1a', kx: '1.34 0 1.55 .5d 1.95 -.84a', kz: '1.34 0 1.95 -1.8', ktip: '1.34 0 1.95 -9.42 2.05 -9.2d 2.15 -9.42a', kroll: '2.48 0 2.72 1.5a',
      hx: '1.34 0 1.7 .96 2.32 1d', htip: '1.34 0 1.7 3 2.15 5.8d 2.3 6.28 2.42 5.8 2.47 6.7a 2.65 6.3', hy: '1.34 1 1.7 0a 1.85 1.1d 2 0a 2.45 0 2.53 .5d 2.62 0a',
      marks: [[.16, 'step', 1, 1.8], [.38, 'step', -1, 2], [1.2, 'rain', 2], [1.33, 'chips', 4, 14], [1.34, 'crumble'], [1.7, 'bonk', .9], [1.95, 'bonk', 1.6, 1], [2, 'bonk', .7], [2.45, 'achoo'], [2.72, 'bonk', 1.2, 1]],
    },
  },
};
