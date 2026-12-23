// js/form_queen.js — GATE RUSH: the SPITTER QUEEN (levels 5, 8, 11, 14, …), a brood mother in a ball gown made of eggs (bosskit.js).
import { SphereGeometry } from 'three';
import { Sculpt } from './bosskit.js';
import { mats, foot, SKIN, PALE, MUSCLE, BONE, CLOTH, DARK, GOO, THREAD } from './bossforms.js';
import { C } from './bossacts.js';
import { clamp } from './util.js';

const EGG = 13, LIGHT = 14;                                           // an egg's skin, and where the light shines through it
/** The part of a ball round its pole (+y), down to the angle t: a yolk, an eyelid, a whole ball. */
const cap = (n, m, t) => new SphereGeometry(1, n, m, 0, 6.3, 0, t);
/** A curved sheet (cloth, shell), seen from outside only: f(i, j) = its point at step i of n around, row j of m down. */
function sheet(n, m, f) {
  const g = new SphereGeometry(1, n, m, 0, 1, 1, 1), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setXYZ(i, ...f(i % (n + 1), i / (n + 1) | 0));
  g.computeVertexNormals();
  return g;
}

/** With which of the four pops each egg goes: left, right, front, and last the one that is awake. */
const POP = [4, 2, 2, 2, 3, 1, 1, 1, 3, 2, 2];
/** Joint b goes the share k of the way to the turn (x, y, z). */
const bend = (b, k, x, y, z) => { const r = b.rotation; r.set(r.x + (x - r.x) * k, y * k, r.z + (z - r.z) * k); };

export function* queen() {
  const s = new Sculpt(mats({ [PALE]: { c2: 0xC2C67C }, [CLOTH]: { c: 0x8A6E86, f: 0.6 } }, { c: 0x6E8C30, r: 0.1, g: 0.2, edge: 0 }, { c: 0xA8CC44, r: 0.1, g: 0.4, edge: 0 }));
  const horn = (mat, ...p) => s.horn(p, { mat, root: 0 });
  const goo = (x, y, z, l) => s.at(x, y, z, null, () => horn(GOO, [0, 0, 0, 0.1], [0, -0.6, 0, 0.05], [0, -0.8, 0, 0.1], [0, -0.9, 0, 0.1], [0, -1, 0, 0.01]), l);   // a hanging string of it, l long
  s.bone('torso', null, 0, 3, 0).bone('chest', 'torso', 0, 3.5, 0).bone('head', 'chest', 0, 5.8, 0.2).bone('jaw', 'head', 0, 6, 0.7).bone('core', 'chest', 0, 4.1, 0.9).bone('skirt', 'torso', 0, 3, 0).bone('hair', 'head', -0.3, 7, -0.2);
  s.both((x, n) => {
    s.bone('arm' + n, 'chest', x, 4.8, 0).bone('delt' + n, 'chest', x, 4.8, 0, 'arm' + n).bone('fore' + n, 'arm' + n, 2.4 * x, 5.2, -0.3).bone('hand' + n, 'fore' + n, 3.1 * x, 3.6, 0.5);
    s.bone('leg' + n, null, 0.8 * x, 2, 0).bone('shin' + n, 'leg' + n, 0.8 * x, 1.1, 0).bone('foot' + n, 'shin' + n, 0.9 * x, 0.4, 0);
    s.bone('low' + n, 'chest', 0.8 * x, 4, 0.3).bone('mand' + n, 'jaw', 0.5 * x, 6.1, 0.5).bone('lid' + n, 'head', 0.35 * x, 6.4, 0.95).bone(x > 0 ? 'plate2' : 'plate3', 'arm' + n, 1.5 * x, 5, 0);
  });
  s.bone('plate1', 'head', 0.4, 7, 0.3).bone('plate4', 'torso', 0, 3.2, 0.2).bone('crown', 'head', 0, 6.9, 0.2);

  // ---- the skirt: a dome of flesh, her brood swelling out of it. An egg: angle, height, radius (the small ones burst through the cloth)
  const E = [], dome = (a, y) => (1 - Math.cos(a) ** 2 / 5) * Math.sqrt(Math.max(0, 1 - ((y - 0.8) / 2.3) ** 2));
  for (let i = 0; i < 11; i++) E.push(i > 8 ? [i * 1.5, 2.2, 0.5] : [i * 0.7 + 0.3, 1.4 - i % 3 * 0.15, i ? 0.64 : 0.9]);
  s.on({ bone: 'skirt', mat: SKIN, k: 0.3, g: 4 }).ell(0, 0.8, -0.15, 2.1, 2.2, 1.7);
  // (each on a joint of its own in its middle: they swell and pop one by one)
  E.forEach(([a, y, R], n) => {
    const r = 2.1 * dome(a, y), at = [Math.sin(a) * r, y, Math.cos(a) * r - 0.15];
    s.bone('egg' + n, 'skirt', ...at);
    s.at(0, y, -0.15, [0, a, 0], () => s.at(0, 0, r, [0.4 - y / 2, 0, 0], () => {
      s.ell(0, 0, -0.3, 1.1, 1.1, 1, { mat: MUSCLE, k: 0.3 }).ell(0, 0, 0, 0.94, 0.94, 0.94, { mat: EGG, k: 0.1, bone: 'egg' + n }).ell(0, 0, 1, 1, 1, 1, { mat: LIGHT, k: 0.4 }).paint();
      s.on({ bone: 'egg' + n }).glow('sacs', 0, 0, 0, 1, 1, 1, { g: cap(n ? 10 : 24, 2, n ? n % 3 * 0.1 + 0.35 : 0.95), rot: [1.57, 0, 0] });
      for (let v = 0; v < 3 && n && n < 9; v++) s.at(0, 0, 0, [0, 0, v * 2 + n], () => horn(MUSCLE, [1, 0, 0, 0.1], [0.9, 0.1, 0.4, 0.07], [0.6, 0, 0.8, 0.05], [0.3, 0.1, 0.95, 0.01]));   // veins
      if (!n) {
        // one of them is awake: it looks out, claws up, its tail curled under it
        s.cyl(0, 0.2, 1, 0.3, 0.3, 0.1, 11, { mat: DARK, rot: [1.57, 0, 0] });
        horn(DARK, [0, 0, 0.9, 0.2], [0, -0.3, 0.8, 0.25], [-0.1, -0.5, 0.8, 0.2], [-0.5, -0.6, 0.6, 0.01]);
        s.both((x, k) => {
          s.glow('eyes', 0.12 * x, 0.2, 1, 0.07, 0.07, 0.1, { seg: 6 }).bone('claw' + k, 'egg0', ...at).on({ bone: 'claw' + k });     // (its arms turn about the egg's middle: they slide along the wall)
          horn(DARK, [0.1 * x, -0.1, 0.9, 0.2], [0.5 * x, -0.2, 0.8, 0.1], [0.6 * x, 0.2, 0.8, 0.1], [0.4 * x, 0.6, 0.7, 0.01]); s.on({ bone: 'egg0' });
        });
      }
      s.on({ bone: 'skirt' });
    }, R));
  });
  s.box(0, -1.4, 0, 3.5, 2.1, 3.5, 0.1).cut();
  yield;
  // the gown: pleats from the waist, arched over every egg and hanging in points between them, tucked in below, and out again as a torn hem
  s.on({ mat: CLOTH }).piece(sheet(60, 7, (i, j) => {
    const a = i * Math.PI / 30, t = j / 5;
    let e = 1;
    for (const [b, y, R] of E) { const d = Math.sin((a - b) / 2) * 3.5 / R; if (R > 0.5 && d * d < 1) e = Math.max(e, 1 + (y + R * 1.2 - 1) * Math.sqrt(1 - d * d)); }
    const y = [1, 0.4 + i * 7 % 12 * 0.04][j - 6] || 3.2 + (e - 3.2) * t, r = dome(a, y) * 2 + (j > 5 ? (j - 6) * (0.2 + i % 2 * 0.1) : 0.5 + (i % 2 - 0.5) * t * 0.1);
    return [Math.sin(a) * r, y, Math.cos(a) * r - 0.15];
  }), 0, 0, 0);
  yield;
  // ---- torso: a starved ribcage on a wasp waist, burst open round the core
  s.on({ bone: 'chest', mat: SKIN, k: 0.2, g: 0 }).at(0, 4.1, 0, null, () => {
    s.cone(0, -1.2, 0, 0, -0.7, 0, 0.4, 0.4, { bone: 'torso' }).ell(0, 0, 0, 0.95, 0.8, 0.65).cone(-0.8, 0.6, 0, 0.8, 0.6, 0, 0.3, 0.3).cone(0, 0.7, 0, 0, 1.9, 0.2, 0.3, 0.2).ell(0, 0.9, 0.6, 0.7, 1, 0.5, { mat: PALE }).paint();
    s.on({ mat: DARK, k: 0.08 }).ell(0, 0, 1.15, 0.65, 0.75, 0.85).cut().ell(0, 0, 0.75, 0.85, 0.95, 0.6, { mat: MUSCLE, rag: 0.2 }).paint().ell(0, 0, 0.6, 0.65, 0.75, 0.6).paint();
    for (let i = 0; i < 4; i++) {
      s.both((x) => { const a = 0.5 + i * 0.6; horn(BONE, ...[[0.8, 0.2, 0.1], [0.9, 0.6, 0.1], [0.9, 1.15, 0.1], [0.55, 1.4, 0.01]].map(([r, z, k]) => [Math.sin(a) * r * x, Math.cos(a) * r, z, k])); });
      horn(BONE, [0, 1 - i * 0.5, -0.4 - i * 0.1, 0.2], [0, 1.4 - i * 0.5, -1 - i * 0.1, 0.01]);
    }
    goo(-0.3, 0, 0.6, 1);
    s.on({ bone: 'core' }).glow('core', 0, 0, 0.7, 0.5, 0.5, 0.4).glow('core', 0.3, 0.3, 0.7, 0.25, 0.25, 0.25, { seg: 7 }).glow('core', -0.3, -0.2, 0.7, 0.3, 0.25, 0.25, { seg: 7 });
  });
  yield;
  // ---- arms: the right one (screen left) in an opera glove, the left one swollen with brood
  s.both((x, n) => {
    const b = x < 0 ? 0.9 : 1.1;
    s.on({ bone: 'delt' + n, mat: SKIN, k: 0.2, g: 0 }).ell(1.2 * x, 4.8, 0, 0.4, 0.4, 0.4).ell(1.2 * x, 4.9, 0, 0.5, 0.5, 0.5, { mat: MUSCLE, rag: 0.2 }).paint();
    goo(1.3 * x, 4.5, 0.2, 0.7 + x * 0.2);
    s.on({ bone: 'arm' + n, k: 0.1 }).cone(1.2 * x, 4.8, 0, 2.4 * x, 5.2, -0.3, 0.27, 0.2);
    s.on({ bone: 'fore' + n }).ell(2.45 * x, 5.2, -0.3, 0.27, 0.27, 0.27).on({ mat: x < 0 ? CLOTH : SKIN }).cone(2.5 * x, 5.1, -0.3, 3.1 * x, 3.7, 0.4, 0.25 * b, 0.2).ell(2.6 * x, 4.7, 0, 0.3 * b, 0.6, 0.3 * b, { rot: [-0.4, 0, 0.4 * x] });
    horn(BONE, [2.45 * x, 5.3, -0.4, 0.2], [2.65 * x, 5.6, -0.7, 0.1], [2.95 * x, 5.8, -0.85, 0.01]);
    s.on({ bone: 'hand' + n, g: 3 }).at(3.1 * x, 3.6, 0.5, null, () => {
      s.cone(0, 0.2, -0.1, 0, -0.1, 0, 0.18, 0.2).ell(0, -0.3, 0.2, 0.4, 0.4, 0.2);
      for (let f = 0; f < 5; f++) {
        const t = f > 3, u = t ? -0.36 * x : (f - 1.5) * 0.2, v = t * 0.35, l = 1.1 - Math.abs(f - 1.5) * 0.1;
        horn(x < 0 ? CLOTH : SKIN, [u, v - 0.35, 0.2, 0.13], [u * 1.6, v - 0.55 * l - 0.15, 0.55, 0.15], [u * 2, v - 1.2 * l, 0.55, 0.1]);
        horn(BONE, [u * 2, v - 1.1 * l, 0.55, 0.1], [u * 2, v - 1.5 * l, 0.55, 0.1], [u * 2, v - 1.95 * l, 0.3, 0.01]);
      }
    }, b);
    // small arms, held up like a lady's: elbow out, the wrist limp
    s.on({ bone: 'low' + n, mat: SKIN, g: 0 }).cone(0.8 * x, 4, 0.2, 1.5 * x, 3.5, 0.5, 0.2, 0.15).cone(1.5 * x, 3.5, 0.5, 1.6 * x, 4, 1.1, 0.15, 0.1);
    for (let f = -1; f < 2; f++) horn(BONE, [(1.6 + f * 0.1) * x, 4, 1.1, 0.1], [(1.6 + f * 0.2) * x, 3.9, 1.4, 0.08], [(1.6 + f * 0.2) * x, 3.4, 1.5, 0.01]);
    // legs
    s.on({ bone: 'leg' + n, k: 0.2 }).cone(0.8 * x, 2, 0, 0.8 * x, 1.1, 0, 0.5, 0.4).on({ bone: 'shin' + n }).cone(0.8 * x, 1.1, 0, 0.9 * x, 0.4, 0, 0.4, 0.35);
    s.on({ bone: 'foot' + n, g: 3 }).at(0.9 * x, 0, 0.4, null, () => foot(s));
  });
  s.on({ bone: 'foreL', mat: MUSCLE, g: 0 }).boil(3.1, 4.7, 0.1, 0.25).boil(2.75, 4.4, 0.5, 0.18);
  yield;
  // ---- head, built round the middle of her face: a long skull, pale heart-shaped cheeks
  s.on({ bone: 'head', mat: SKIN, k: 0.16, g: 2 }).at(0, 6.4, 0.7, null, () => {
    s.ell(0, 0.2, -0.5, 0.7, 0.6, 0.7).ell(0, 0.3, -1, 0.45, 0.45, 0.65);
    s.on({ mat: PALE, k: 0.1 }).ell(0, 0, 0, 0.65, 0.45, 0.4).box(0, -0.3, 0.1, 0.4, 0.15, 0.3, 0.1);
    s.both((x, n) => {
      const r = [0, 0.3 * x, 0.4 * x];
      s.on({ mat: PALE }).ell(0.5 * x, -0.2, 0, 0.25, 0.13, 0.3, { rot: r }).cone(0.65 * x, 0.3, 0, 0.1 * x, 0.1, 0.3, 0.1, 0.12, { mat: SKIN });   // cheek, brow
      s.on({ mat: DARK, k: 0.05 }).ell(0.35 * x, 0, 0.25, 0.35, 0.25, 0.3, { rot: r, rag: 0.03 }).paint().ell(0.07 * x, -0.2, 0.4, 0.04, 0.1, 0.1, { rot: r }).cut();
      s.at(0.35 * x, 0, 0.25, r, () => {                             // the eye, its heavy lid (one droops), slit pupil, lashes
        s.glow('eyes', 0, 0, 0, 0.27, 0.2, 0.18).piece(cap(10, 4, x > 0 ? 1.35 : 1.5).scale(0.3, 0.24, 0.22), 0, 0, 0, { mat: CLOTH, rot: [0.5, 0, 0], bone: 'lid' + n });
        horn(THREAD, [0, -0.02, 0.15, 0.05], [0, -0.15, 0.15, 0.02]);
        for (let i = 0; i < 3; i++) horn(THREAD, [0.25 * x, 0.12 - i * 0.06, 0.08, 0.04], [0.45 * x, 0.24 - i * 0.12, 0.08, 0.01]);
      });
      s.glow('eyes', 0.65 * x, 0.15, 0, 0.1, 0.1, 0.1, { seg: 6 });
    });
    s.ell(0, -0.45, 0.1, 0.4, 0.1, 0.5, { mat: DARK, rag: 0.02 }).paint().ell(0.5, 0.7, -0.6, 0.5, 0.3, 0.6, { mat: MUSCLE }).paint();   // mouth; the wound under half her crown
    for (let i = -3; i < 4; i++) horn(BONE, [i * 0.12, -0.35, 0.4 - i * i * 0.02, 0.06], [i * 0.11, i % 2 * 0.05 - i * i * 0.02 - 0.55, 0.4 - i * i * 0.02, 0.01]);
    // ---- the lower jaw, split in two mandibles
    s.on({ bone: 'jaw', g: 1, k: 0.1 }).ell(0, -0.45, 0, 0.35, 0.12, 0.3, { mat: MUSCLE }).glow('sacs', 0, -0.4, 0, 0.3, 0.13, 0.25, { seg: 8 });
    goo(0.2, -0.5, 0.4, 0.8); goo(-0.12, -0.5, 0.4, 0.5);
    s.both((x, n) => {
      s.on({ bone: 'mand' + n, mat: SKIN }).cone(0.5 * x, -0.2, -0.2, 0.35 * x, -0.6, 0.2, 0.17, 0.15).cone(0.35 * x, -0.6, 0.2, 0.2 * x, -0.65, 0.5, 0.15, 0.1, { mat: PALE });
      horn(BONE, [0.2 * x, -0.7, 0.4, 0.16], [0.1 * x, -0.5, 0.7, 0.1], [0.1 * x, -0.2, 0.7, 0.01]);
    });
    // ---- crown: a band of bone, five spikes, an egg for a jewel; her left half is a plate
    for (let k = -4; k < 5; k++) s.on({ bone: k > 0 ? 'plate1' : 'crown', mat: BONE }).at(0, 0.5, -0.5, [0, k * 0.4, 0], () => {
      const l = [0.8, 1.1, 1.27, 0.6, 1][k / 2 + 2], o = k * k * 0.03;
      s.plate(0, 0, 0.6, 0.3, 0.25, 0.13, { rot: [-0.3, 0, 0] });
      if (l) horn(BONE, [0, 0, 0.5, 0.2], [0, l / 2, 0.5 + o / 2, 0.14], [0, l, 0.5 + o, k === 2 ? 0.1 : 0.01]);
    });
    s.on({ bone: 'crown' }).glow('sacs', 0, 0.55, 0.15, 0.1, 0.15, 0.1, { seg: 6 }).on({ bone: 'hair' });
    for (let i = 0; i < 3; i++) horn(MUSCLE, [-0.3, 0.6, -0.8, 0.2], [-0.85, 0.8 - i * 0.1, -0.8, 0.2], [-1.2 - i * 0.1, 0.3, -0.8, 0.2], [-1.1 - i * 0.2, -0.4, -0.7, 0.2], [-1.3 - i * 0.25, i * 0.25 - 1, -0.6, 0.01]);
  });
  yield;
  // ---- puffed sleeves: two big limpet shells, ribbed and jagged, plum inside
  for (const d of [1, -1]) s.both((x) => s.at(1.4 * x, 4.9, 0, [0.1, 0, -0.4 * x], () => s.piece(sheet(18, 4, (i, j) => {
    const a = d * i * Math.PI / 9, r = Math.sin(j * 0.38) * (i % 2 ? 0.66 : 0.8);
    return [Math.sin(a) * r, 0.85 + d * 0.02 - j * 0.3 + (j > 3 && i % 2 ? 0.2 : 0), Math.cos(a) * r];
  }), 0, 0, 0, { mat: d > 0 ? BONE : MUSCLE, bone: x > 0 ? 'plate2' : 'plate3' })));
  // ---- the corset: slats of rib and shell, laced in front
  s.on({ bone: 'plate4', mat: BONE });
  for (let i = -3.5; i < 4; i++) s.at(0, 3.2, 0, [0, i * 0.4, 0], () => s.plate(0, Math.abs(i) * 0.1, 0.5, 0.2, 0.9, 0.1, { rot: [0.1, 0, 0] }));
  for (let i = 0; i < 2; i++) s.both((x) => horn(THREAD, [-0.12 * x, 3.2 + i * 0.2, 0.58, 0.03], [0.12 * x, 3.35 + i * 0.2, 0.58, 0.02]));
  // ---- only in her entrance: the strand she comes down on, from far above to between her shoulders
  s.bone('propStrand', null, 0, 20, -0.5).on({ bone: 'propStrand' });
  s.horn([[0, 20, -0.5, 0.2], [0, 14, -0.5, 0.12], [0, 11, -0.5, 0.22], [0, 9.6, -0.5, 0.14], [0, 7, -0.7, 0.3], [0, 5.8, -0.6, 0.45], [0, 5, -0.4, 0.01]], { mat: GOO, sides: 7, root: 0 });
  s.both((x) => horn(GOO, [0, 9.4, -0.5, 0.12], [0.35 * x, 7.6, -0.6, 0.08], [0.7 * x, 6, -0.5, 0.12], [0.85 * x, 5, -0.3, 0.01]));

  // What only she can do. o1: so many of her four arms are wrapped round her (the two big ones almost together); below 0 she hisses: elbows to the front, the jaw off its hinges; with her
  // head alone: the crown slips over one eye · o2: so many times eggs have popped · o3: the gown pressed flat (0.1 = by a tenth) · o4: the strand · o5: her
  // lids, + shut, - wide open and the claws spread · o6: the brood stirs
  const anim = (by, a, p) => {
    const j = a.jaw / 2, w = Math.sin(a.t * 1.9) * 0.1, r = a.raise * 0.4, wrap = p[C.o1], q = p[C.o3], stir = p[C.o6], slip = a.loose ? wrap : 0;
    by.mandL.rotation.set(0, j, j); by.mandR.rotation.set(0, -j, -j); by.hair.rotation.z = w / 2; by.lidL.rotation.x = by.lidR.rotation.x = p[C.o5];
    by.jaw.position.y = 0.2 + Math.min(0, wrap) * 0.7;
    by.crown.position.set(0, 1.1 - slip * 0.55, slip * 0.4); by.crown.rotation.set(slip * 0.2, slip * 0.3, slip * 0.55);
    if (a.loose) return;
    const L = clamp((wrap - 2.4) / 1.6, 0, 1), R = clamp((wrap - 2) / 1.6, 0, 1), fan = 1 - Math.min(0, p[C.o5]) * 0.4;
    bend(by.armL, L, -0.4, -0.33, -1.35); bend(by.foreL, L, -0.7, -0.3, -0.6); by.handL.rotation.z = -L / 2; by.handL.scale.x = fan - L * 0.4;
    bend(by.armR, R, -0.34, 0.17, 1.34); bend(by.foreR, R, -0.5, 0.33, 0.8); by.handR.rotation.z = R / 2; by.handR.scale.x = fan - R * 0.4;
    if (wrap < 0) { by.armL.rotation.y = wrap; by.armR.rotation.y = -wrap; }
    by.lowL.rotation.set(w - r, clamp(wrap - 1, 0, 1) * -1.2, 0); by.lowR.rotation.set(-w - r, clamp(wrap, 0, 1) * 1.2, 0);
    for (let i = 0; i < 11; i++) {                                     // her eggs: before its turn one swells
      const u = p[C.o2] - POP[i];
      by.skirt.children[i].scale.setScalar(u > 0 ? 0.2 : 1 + Math.max(0, u + 1) ** 3 * 0.4 + stir * 0.1 * (1 + Math.sin(a.t * (3 + i % 3) + i * 2)));
    }
    by.clawL.rotation.z = stir * 0.5 * Math.sin(a.t * 16); by.clawR.rotation.z = stir * 0.5 * Math.sin(a.t * 16 + 2);
    // the gown is a cushion between her and the road; without its eggs it lets her sink in, and drawn tight (o3 < 0) it presses her out
    const wide = 1 + q * (q > 0 ? 0.5 : 2.4), sink = Math.min(1, p[C.o2]) * q * 1.4;
    by.torso.position.y -= 3 * q + sink; by.skirt.position.y = sink; by.skirt.scale.set(wide, 1 - q, wide); by.skirt.rotation.z = a.swing * 0.1 + stir * 0.09 * Math.sin(a.t * 2.3);
    by.legR.scale.copy(by.legL.scale.setScalar(clamp(1 - Math.abs(q) * 3 - p[C.y] * 1.6, 0.01, 1)));               // under a flat gown and in the air she draws them in
    by.propStrand.scale.setScalar(p[C.o4]);
  };
  return { sc: s, cells: { 0: 0.17, 1: 0.09, 2: 0.08, 3: 0.12, 4: 0.17 }, anim };
}

export const FORMS = { queen };

/** Lines that shoot to v just after t, hold it until `to` and are back at rest at `end`. */
const hold = (t, to, end) => (v) => `0 0 ${t} 0 ${t + 0.12} ${v}o ${to} ${v * 0.9} ${end} 0`;
const hiss = hold(1.4, 1.74, 2.1), fling = hold(0.24, 0.8, 1.3);

export const ACTS = {
  queen: {
    marks: {
      /** The gown sits down on the road (into a puddle of r m), or pushes off it: goo runs out from under it on all sides. (No puddle in the rage: the road would carry it through the squad, and it reads as acid.) */
      sit(fx, g, u, r) {
        for (let a = 0; a < 6; a += 0.9) fx.goo(g.x + Math.sin(a) * 2, 0.3, g.z + Math.cos(a) * 2, 4, 6, Math.sin(a), Math.cos(a));
        fx.splat(g.x, g.z, r); fx.shock(g.x, g.z, 2.4); fx.addTrauma(0.3);
      },
      say(fx, g, u, cue, pitch) { fx.sound(cue, g.x, g.z, pitch ? 0.4 : 1, pitch); },
      /** An egg x m beside her middle goes, and what was in it flies off to that side. */
      pop(fx, g, u, x, pitch) {
        fx.goo(g.x + x, 1.4, g.z + 1, 8, 16); fx.goo(g.x + x, 1.4, g.z + 1, 5, 18, x / 2, 0.3); fx.sound('pop', g.x, g.z, 1, pitch); fx.addTrauma(0.2);
      },
      /** Raging, she drips from the hem. */
      drip(fx, g, u, a, b, sys, n) { fx.goo(g.x + Math.sin(n) * 2, g.y + 0.3, g.z + 1, 1, 0.5); },
    },
    enter: {
      roarAt: -1, from: -27.4, plant: 0.66, z: '0 0', feet: '0 0', gait: '0 0', down: '0 0', out: '0 0', ch: '0 17 .6 13.4 1 11.8 1.7 11.8 2.4 15',
      y: '0 5.6 .66 0', turn: '0 -2.6 .8 0d', o4: '0 1 .78 1 .9 0a', o3: '0 -.07 .66 0 .76 .4d .9 -.06 1.02 .04 1.14 0', o1: '0 4 .9 4 1.22 0 1.4 0 1.52 -.5 1.74 -.5 2.1 0',
      arms: hiss(1.15), bend: hiss(0.65), hand: hiss(-0.35), lean: hiss(0.15), neck: hiss(0.6), jaw: hiss(1.25), shake: hiss(0.8), o6: hiss(1),
      nod: '0 .5 .92 .5 1.06 0 1.4 0 1.52 -.25o 1.74 -.2 2.1 0', tilt: '0 0 .98 0 1.26 .5 1.4 .54 1.5 0o', o5: '0 .9 .96 .9 1.08 0 1.4 .1 1.52 -.7o 1.74 -.6 2.1 0',
      marks: [[0.67, 'sit', 4], [0.78, 'say', 'goo', 1.7], [0.94, 'say', 'armour', 1.1], [1.03, 'say', 'armour', 1.25], [1.1, 'say', 'armour', 1.4], [1.18, 'say', 'armour', 1.6], [1.48, 'roar'], [1.48, 'say', 'hiss'], [1.52, 'spew', 2]],
    },
    calm: { from: -22.2, home: '0 0 2.28 0 2.38 1' },
    rage: {
      first: 0.8, down: '0 0', lean: '0 0', o1: '0 0 .04 2 .2 4 .25 4 .34 2 .36 0', o3: '0 0 .2 .3d .33 -.15a .55 .08 .8 0', o5: fling(-0.7),
      arms: fling(1.7), out: fling(0.9), bend: fling(0.4), hand: fling(-0.5), nod: '0 0 .2 .6 .34 -.2d .8 -.1 1.3 0',
      marks: [[0.3, 'beat'], [0.3, 'say', 'hiss'], [0.32, 'sit'], [0.36, 'spew', 2]],
    },
    fury: 'y .7 0 1.57 y .14 2.4 0 gait -1 0 1.57 o6 1 0 1.57', steam: false, furyMarks: [[0.3, 'drip']],
    die: {
      down: '0 0', lean: '0 0', belly: '0 0', puff: '0 0', sunk: '0 0', shake: '0 0 .06 .6 .8 0 1.05 0 1.27 2', glow: '0 0 1.05 0 1.27 .8a 1.29 0h',
      o2: '0 0 .15 1 .33 2 .5 3 .6 4.1', o3: '0 0 .15 0 .2 .15 .33 .12 .38 .3 .5 .25 .62 .5 1.05 .55 1.1 .65 1.18 -.18a', out: '0 0 .1 .9 .3 .6 .6 1.25 1.05 1.25 1.18 -.8a', o5: '0 0 .1 -.8 1.9 -.8 2.2 .2 2.3 -1a', o1: '2.2 0 2.3 1a',
      roll: '0 0 .1 0 .2 .22 .33 .16 .42 -.24 .5 -.2 .65 0', look: '0 0 .1 0 .2 -.6 .33 -.5 .42 .6 .5 .5 .65 0',
      hy: '1.27 0 1.45 .3d 1.7 0a 1.85 1.1d 2 0a 2.1 .3d 2.15 0a', hx: '1.27 0 1.7 .96 2.32 1d', htip: '1.27 0 1.7 8.6 2.15 12d 2.32 12.4d',
      marks: [[0.15, 'pop', -1.8, 1], [0.33, 'pop', 1.6, 1.12], [0.5, 'pop', -0.6, 1.26], [0.58, 'pop', 0.6, 0.8], [1.27, 'burst'], [1.7, 'bonk', 0.9], [2, 'bonk', 0.7], [2.3, 'say', 'bonk', 2]],
    },
  },
};
