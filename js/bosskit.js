// js/bosskit.js — GATE RUSH: the boss sculpting kit (1.8.0).
//
// A boss is a list of blended shapes (round cones, ellipsoids, rounded boxes) in rig space: metres, feet at y 0, facing +Z (the
// squad), its own left arm at +x. meshSculpt() turns them into ONE skinned geometry: surface nets over the shapes' signed
// distance, vertices moved onto the true surface, smooth normals, and from the same field the contact shading, the edge wear, the
// blotches and the bone weights (so elbows and knees bend without gaps). Hard parts (plates, doors, teeth, horns, ribs) are plain
// low-poly pieces with crisp edges, merged into the same geometry. No assets, no textures: a boss costs a few hundred numbers.
//
// meshSculpt is a generator: every yield is a place to stop for this frame (about 0.2 ms of work on a PC, 1 ms on a phone), so a
// boss is built in slices and never freezes a frame (bossrig.js). Init-time code: it allocates.
//
// Vertex data: position, normal, color (linear, shading baked in), aSurf (roughness, metalness, own glow, facets), skinIndex and
// skinWeight (two bones at most).
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, Euler, Float32BufferAttribute, IcosahedronGeometry, Matrix3, Matrix4, Quaternion, SphereGeometry, TorusGeometry, Vector3 } from 'three';

const CONE = 0, ELL = 1, BOX = 2;                 // shape types
const ADD = 0, CUT = 1, PAINT = 2;                // what a shape does: melts in, carves out, only recolours
const AO_REACH = 0.7;                             // m: how far the contact shading looks along the normal
const B = 4;                                      // grid nodes per block side (blocks the surface does not touch are skipped)
// The packed shape table T: STRIDE numbers per shape. 0 type · 1–3 centre (cone: end a) · 4–6 cone: unit axis, ellipsoid: 1 / radii,
// box: half sizes · 7 cone: radius a, ellipsoid: smallest radius, box: corner radius · 8–16 local axes in rows (cone: 8 radius b,
// 9 length, 10 / 11 cosine / sine of its slope) · then the fields below.
const K_ = 17, SHARP_ = 18, D_ = 19, BONE_ = 20, MAT_ = 21, RAG_ = 22, STRIDE = 24;

const _e = new Euler(), _q = new Quaternion(), _m4 = new Matrix4(), _n3 = new Matrix3(), _p = new Vector3(), _v = new Vector3(), _a = new Vector3(), _b = new Vector3(), _c = new Vector3();
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Signed distance of the shape at offset o of the table T. */
function dist(T, o, x, y, z) {
  const px = x - T[o + 1], py = y - T[o + 2], pz = z - T[o + 3], t = T[o];
  if (t === CONE) {
    const v = px * T[o + 4] + py * T[o + 5] + pz * T[o + 6], q = px * px + py * py + pz * pz - v * v, u = q > 0 ? Math.sqrt(q) : 0;
    const sa = T[o + 10], sb = T[o + 11], k = v * sa - u * sb, h = T[o + 9];
    if (k < 0) return Math.sqrt(u * u + v * v) - T[o + 7];
    if (k > sa * h) return Math.sqrt(u * u + (v - h) * (v - h)) - T[o + 8];
    return u * sa + v * sb - T[o + 7];
  }
  const lx = px * T[o + 8] + py * T[o + 9] + pz * T[o + 10], ly = px * T[o + 11] + py * T[o + 12] + pz * T[o + 13], lz = px * T[o + 14] + py * T[o + 15] + pz * T[o + 16];
  if (t === ELL) {
    const ix = T[o + 4], iy = T[o + 5], iz = T[o + 6], a = lx * ix, b = ly * iy, c = lz * iz, k0 = Math.sqrt(a * a + b * b + c * c);
    if (k0 < 1e-4) return -T[o + 7];
    const a1 = a * ix, b1 = b * iy, c1 = c * iz;
    return k0 * (k0 - 1) / Math.sqrt(a1 * a1 + b1 * b1 + c1 * c1);
  }
  const r = T[o + 7], qx = Math.abs(lx) - T[o + 4] + r, qy = Math.abs(ly) - T[o + 5] + r, qz = Math.abs(lz) - T[o + 6] + r;
  const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, oz = qz > 0 ? qz : 0, m = Math.max(qx, qy, qz);
  return Math.sqrt(ox * ox + oy * oy + oz * oz) + (m < 0 ? m : 0) - r;
}

/** The field of the list L (offsets): its adds melted together in order, then its cuts carved out. */
function field(T, L, x, y, z) {
  const A = L.a, C = L.c;
  let d = 1e9;
  for (let i = 0; i < A.length; i++) {
    const e = dist(T, A[i], x, y, z), k = T[A[i] + K_], h = k - Math.abs(d - e);
    d = d < e ? d : e;
    if (h > 0) d -= h * h / (4 * k);
  }
  for (let i = 0; i < C.length; i++) {
    const e = -dist(T, C[i], x, y, z), k = T[C[i] + K_], h = k - Math.abs(d - e);
    d = d > e ? d : e;
    if (h > 0) d += h * h / (4 * k);
  }
  return d;
}

function hash(ix, iy, iz) {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(iz, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Value noise, −1 … 1. */
function noise(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  let u = x - ix, v = y - iy, w = z - iz;
  u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); w *= w * (3 - 2 * w);
  let r = 0;
  for (let i = 0; i < 8; i++) r += (i & 1 ? u : 1 - u) * (i & 2 ? v : 1 - v) * (i & 4 ? w : 1 - w) * hash(ix + (i & 1), iy + ((i >> 1) & 1), iz + (i >> 2));
  return r * 2 - 1;
}

/**
 * The sculpt: bones, shapes, hard pieces, glowing pieces. Set the current bone / material / blend / group with on({ bone, mat, k, g }),
 * then add shapes; the last argument of every call overrides any of them (and sharp, rag, rot). Both sides at once: both((x, n) => …).
 * mats: [{ c, c2, r, m, g, n, edge, f }] = colour, blotch colour, roughness, metalness, own glow, blotchiness, edge wear, facets (0 smooth … 1 flat).
 */
export class Sculpt {
  constructor(mats) {
    this.mats = mats; this.bones = []; this.id = {}; this.shapes = []; this.pieces = []; this.glows = []; this.frame = null;
    this.cur = { bone: 'torso', mat: 0, k: 0.25, g: 0 };
    this._t = new Float64Array(64 * STRIDE); this._n = 0;          // the shapes packed so far (snap)
  }
  /** Bone `name` under `parent` (null = the rig's root) with its joint at (x, y, z) in rig space. half: a bone whose turn this one shares half-way (a shoulder: the armpit does not tear). */
  bone(name, parent, x, y, z, half) { this.id[name] = this.bones.length; this.bones.push({ name, parent, x, y, z, half: half || null }); return this; }
  on(o) { Object.assign(this.cur, o); return this; }
  both(f) { f(1, 'L'); f(-1, 'R'); return this; }

  _add(o, v) {
    const c = this.cur, q = o || {}, s = { op: ADD, g: q.g === undefined ? c.g : q.g, v };
    if (v[0] !== CONE) { const e = q.rot ? _m4.makeRotationFromEuler(_e.set(q.rot[0], q.rot[1], q.rot[2])).elements : _m4.identity().elements; for (let i = 0; i < 9; i++) v[8 + i] = e[(i / 3 | 0) * 4 + i % 3]; }
    const F = this.frame, z = F ? _c.setFromMatrixColumn(F, 0).length() : 1;                        // in a frame: moved, turned, scaled with it
    if (F) {
      _p.set(v[1], v[2], v[3]).applyMatrix4(F).toArray(v, 1);
      if (v[0] === CONE) { _p.set(v[4], v[5], v[6]).transformDirection(F).toArray(v, 4); v[8] *= z; v[9] *= z; } else for (let i = 0; i < 3; i++) { v[4 + i] *= v[0] === ELL ? 1 / z : z; _p.fromArray(v, 8 + i * 3).transformDirection(F).toArray(v, 8 + i * 3); }
      v[7] *= z;
    }
    v[K_] = Math.max(1e-3, (q.k === undefined ? c.k : q.k) * z); v[SHARP_] = q.sharp || 0.045; v[RAG_] = q.rag === undefined ? 0.12 : q.rag;
    v[BONE_] = this.id[q.bone || c.bone]; v[MAT_] = q.mat === undefined ? c.mat : q.mat;
    this.shapes.push(s);
    return this;
  }
  /** Round cone from a (radius ra) to b (radius rb): limbs, necks, fingers. */
  cone(ax, ay, az, bx, by, bz, ra, rb, o) {
    const h = Math.max(1e-4, Math.hypot(bx - ax, by - ay, bz - az)), sb = Math.max(-0.999, Math.min(0.999, (ra - rb) / h));
    return this._add(o, [CONE, ax, ay, az, (bx - ax) / h, (by - ay) / h, (bz - az) / h, ra, rb, h, Math.sqrt(1 - sb * sb), sb]);
  }
  /** Ellipsoid with radii rx, ry, rz; o.rot = [x, y, z] radians. */
  ell(x, y, z, rx, ry, rz, o) { return this._add(o, [ELL, x, y, z, 1 / rx, 1 / ry, 1 / rz, Math.min(rx, ry, rz)]); }
  /** Rounded box with half sizes hx, hy, hz and corner radius r. */
  box(x, y, z, hx, hy, hz, r, o) { return this._add(o, [BOX, x, y, z, hx, hy, hz, r]); }
  /** The last shape carves out of its group instead of melting in. */
  cut() { this.shapes[this.shapes.length - 1].op = CUT; return this; }
  /** The last shape only recolours the skin of its group inside it (k = softness, rag = how ragged its edge is, m). */
  paint() { this.shapes[this.shapes.length - 1].op = PAINT; return this; }

  _place(x, y, z, rot, sx, sy, sz) {
    const m = new Matrix4().compose(_p.set(x, y, z), rot ? _q.setFromEuler(_e.set(rot[0], rot[1], rot[2])) : _q.identity(), _v.set(sx, sy, sz));
    return this.frame ? m.premultiply(this.frame) : m;
  }
  /** Everything added inside f (shapes, pieces, glows) stands in a frame at (x, y, z), turned by rot, scaled by z1: a hand, a mask or a car door is built once around the origin, then worn. Not for the on-the-skin helpers. */
  at(x, y, z, rot, f, z1 = 1) { const o = this.frame; this.frame = this._place(x, y, z, rot, z1, z1, z1); f(this); this.frame = o; return this; }
  /** A crisp piece: geometry g (local), moved by rot then to (x, y, z), on o.bone with o.mat. o.wear = how light its bevels are. */
  piece(g, x, y, z, o) {
    const c = this.cur, q = o || {};
    this.pieces.push({ g, m: this._place(x, y, z, q.rot, 1, 1, 1), bone: this.id[q.bone || c.bone], mat: q.mat === undefined ? c.mat : q.mat, wear: q.wear === undefined ? 1 : q.wear, root: q.root === undefined ? 1 : q.root });
    return this;
  }
  /** Bevelled box (full sizes). */
  plate(x, y, z, w, h, d, o) { return this.piece(bevelBox(w, h, d, (o && o.bevel) || Math.min(w, h, d) * 0.22), x, y, z, o); }
  /** Horn, tooth, claw, rib, rag: a tapered tube through pts [[x, y, z, radius], …] with o.sides sides (5); darker at its root unless o.root = 0. */
  horn(pts, o) { return this.piece(tube(pts, (o && o.sides) || 5), 0, 0, 0, o); }
  cyl(x, y, z, r1, r2, h, sides, o) { return this.piece(new CylinderGeometry(r1, r2, h, sides).toNonIndexed(), x, y, z, o); }
  ring(x, y, z, R, r, o) { return this.piece(new TorusGeometry(R, r, (o && o.sides) || 5, (o && o.seg) || 12), x, y, z, o); }

  /** The point of the current group's skin nearest to (x, y, z), as [x, y, z, nx, ny, nz]. Call it (and the helpers below) after the body's shapes. */
  snap(x, y, z) {
    const S = this.shapes;
    if (this._n < S.length) { if (this._t.length < S.length * STRIDE) { const t = new Float64Array(S.length * 2 * STRIDE); t.set(this._t); this._t = t; } while (this._n < S.length) packOne(this._t, this._n, S[this._n++]); }
    const T = this._t, L = { a: [], c: [] }, e = 0.03;
    this.shapes.forEach((s, i) => { if (s.g === this.cur.g && s.op !== PAINT) (s.op === ADD ? L.a : L.c).push(i * STRIDE); });
    let dm = 1e9;                                                  // only shapes this near can touch the way to the skin
    for (const s of L.a) dm = Math.min(dm, T[s + D_] = dist(T, s, x, y, z));
    L.a = L.a.filter((s) => T[s + D_] < dm + 2 * Math.abs(dm) + T[s + K_] + 0.6);
    let gx = 0, gy = 1, gz = 0;
    for (let i = 0; i < 8; i++) {
      const f1 = field(T, L, x + e, y - e, z - e), f2 = field(T, L, x - e, y - e, z + e), f3 = field(T, L, x - e, y + e, z - e), f4 = field(T, L, x + e, y + e, z + e), d = (f1 + f2 + f3 + f4) / 4;
      gx = f1 - f2 - f3 + f4; gy = f3 + f4 - f1 - f2; gz = f2 + f4 - f1 - f3;
      const l = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1; gx /= l; gy /= l; gz /= l; x -= gx * d; y -= gy * d; z -= gz * d;
    }
    return [x, y, z, gx, gy, gz];
  }
  /** A spike of length l and root radius r standing on the skin near (x, y, z), leaning by o.lean [x, y, z]. */
  spike(x, y, z, l, r, o) {
    const [a, b, c, nx, ny, nz] = this.snap(x, y, z), q = (o && o.lean) || [0, 0, 0], at = (t, k) => [a + nx * l * t + q[0] * l * t * t, b + ny * l * t + q[1] * l * t * t, c + nz * l * t + q[2] * l * t * t, k];
    return this.horn([at(-0.12, r), at(0.45, r * 0.68), at(1, 0.015)], o);
  }
  /** n stitches across the line a → b on the skin (o.w = their length). */
  stitch(ax, ay, az, bx, by, bz, n, o) {
    const w = ((o && o.w) || 0.2) / 2;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, p = this.snap(ax + (bx - ax) * t, ay + (by - ay) * t, az + (bz - az) * t);
      _a.set(bx - ax, by - ay, bz - az).cross(_b.set(p[3], p[4], p[5])).normalize();
      const e = (k, u) => [p[0] + _a.x * k + p[3] * u, p[1] + _a.y * k + p[4] * u, p[2] + _a.z * k + p[5] * u, 0.028];
      this.horn([e(-w, -0.02), e(-w * 0.6, 0.035), e(w * 0.6, 0.035), e(w, -0.02)], Object.assign({ sides: 3, root: 0 }, o));
    }
    return this;
  }
  /** Goo running down the skin from (x, y, z): length l, radius r, out of a puddle of the same material. */
  drip(x, y, z, l, r, o) {
    const pts = [], f = this.snap(x, y, z), m = Object.assign({}, this.cur, o);
    for (let i = 0; i <= 5; i++) { const p = this.snap(x, y, z), k = [1.7, 1.15, 0.8, 0.7, 0.85, 1.25][i] * r; pts.push([p[0] - p[3] * k * 0.3, p[1] - p[4] * k * 0.3, p[2] - p[5] * k * 0.3, k]); x = p[0] + p[3] * 0.04; y = p[1] - l / 5; z = p[2] + p[5] * 0.04; }
    const q = pts[5]; pts.push([q[0], q[1] - r * 0.9, q[2], r * 0.85], [q[0], q[1] - r * 1.35, q[2], 0.01]);
    this.horn(pts, Object.assign({ root: 0, sides: 6 }, o));
    this.ell(f[0], f[1] + r, f[2], r * 3.4, r * 2.2, r * 3.4, { mat: m.mat, bone: m.bone, rag: r * 2.2, k: 0.04 });
    return this.paint();
  }
  /** A flat band (width w, thickness t) on the skin along the rough points pts: a strap, a belt, a bandage. */
  strap(pts, w, t, o) {
    const S = [], P = [];
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.24)); for (let k = i ? 1 : 0; k <= n; k++) S.push(this.snap(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n)); }
    const ring = S.map((p, i) => {                                 // four corners: under left, over left, over right, under right
      const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)];
      _v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(_a.set(p[3], p[4], p[5])).normalize().multiplyScalar(w / 2);
      return [[1, -0.06], [0.86, t], [-0.86, t], [-1, -0.06]].map(([k, u]) => [p[0] + _v.x * k + p[3] * u, p[1] + _v.y * k + p[4] * u, p[2] + _v.z * k + p[5] * u]);
    });
    for (let i = 0; i < ring.length - 1; i++) for (let k = 0; k < 3; k++) { const a = ring[i][k], b = ring[i][k + 1], c = ring[i + 1][k + 1], d = ring[i + 1][k]; P.push(...a, ...c, ...b, ...a, ...d, ...c); }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.computeVertexNormals();
    return this.piece(g, 0, 0, 0, o);
  }
  /** A glowing boil of radius r in a swollen rim. */
  boil(x, y, z, r, o) { const p = this.snap(x, y, z); return this.glow('sacs', p[0] + p[3] * r * 0.25, p[1] + p[4] * r * 0.25, p[2] + p[5] * r * 0.25, r, r, r, Object.assign({ seg: 8 }, o)).ell(p[0] - p[3] * r * 0.4, p[1] - p[4] * r * 0.4, p[2] - p[5] * r * 0.4, r * 1.35, r * 1.35, r * 1.35, Object.assign({ k: r * 0.8 }, o)); }

  /** A rough stone with radii rx, ry, rz, flat facets; every seed is another stone (o.detail 0 = 20, 1 = 80 triangles). */
  rock(x, y, z, rx, ry, rz, seed, o) {
    const g = new IcosahedronGeometry(1, (o && o.detail) || 0), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i); const k = 0.82 + 0.36 * hash(Math.round(_v.x * 50) + seed * 7, Math.round(_v.y * 50), Math.round(_v.z * 50)); P.setXYZ(i, _v.x * rx * k, _v.y * ry * k, _v.z * rz * k); }
    g.computeVertexNormals();
    return this.piece(g, x, y, z, o);
  }
  /** A ragged hem: n torn strips of length ~l hanging from the line pts [[x, y, z], …] (o.closed: a ring), leaning outward by o.out from o.mid [x, z]. */
  fringe(pts, l, n, o) {
    const q = Object.assign({ out: 0.12, mid: [0, 0], r: 0.16 }, o), m = q.closed ? pts.length : pts.length - 1;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n * m, k = Math.floor(u), t = u - k, a = pts[k], b = pts[(k + 1) % pts.length], x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = a[2] + (b[2] - a[2]) * t;
      const d = Math.hypot(x - q.mid[0], z - q.mid[1]) || 1, ox = (x - q.mid[0]) / d * q.out, oz = (z - q.mid[1]) / d * q.out, h = l * (0.6 + 0.8 * hash(i, 3, n));
      this.horn([[x, y, z, q.r], [x + ox, y - h * 0.5, z + oz, q.r * 0.7], [x + ox * 1.2, y - h, z + oz * 1.2, 0.02]], Object.assign({ sides: 3, root: 0 }, o));
    }
    return this;
  }

  /** Glowing piece (unlit): kind 'eyes' | 'sacs' | 'core'; an ellipsoid, or o.g = any geometry. */
  glow(kind, x, y, z, rx, ry, rz, o) { const q = o || {}; this.glows.push({ kind, m: this._place(x, y, z, q.rot, rx, ry, rz), bone: this.id[q.bone || this.cur.bone], g: q.g || null, seg: q.seg || 10 }); return this; }
}

/** A box whose twelve edges are cut at 45° (44 triangles), flat shaded; aWear marks the bevels. */
export function bevelBox(w, h, d, b) {
  const P = [], W = [], x = w / 2, y = h / 2, z = d / 2;
  const tri = (p, q, r, e) => { P.push(...p, ...q, ...r); W.push(e, e, e); };
  const quad = (p, q, r, s, e) => { tri(p, q, r, e); tri(p, r, s, e); };
  // a corner (sx, sy, sz) has three points, one on each of its faces
  const pt = (k, axis) => [k[0] * (x - (axis === 0 ? 0 : b)), k[1] * (y - (axis === 1 ? 0 : b)), k[2] * (z - (axis === 2 ? 0 : b))];
  for (let a = 0; a < 3; a++) for (const s of [1, -1]) {
    const n = (a + 1) % 3, o = (a + 2) % 3, at = (u, v, axis) => { const k = [0, 0, 0]; k[a] = s; k[n] = u; k[o] = v; return pt(k, axis); };
    if (s > 0) quad(at(-1, -1, a), at(1, -1, a), at(1, 1, a), at(-1, 1, a), 0); else quad(at(-1, -1, a), at(-1, 1, a), at(1, 1, a), at(1, -1, a), 0);
    for (const u of [1, -1]) if (s * u > 0) quad(at(u, -1, a), at(u, -1, n), at(u, 1, n), at(u, 1, a), 1); else quad(at(u, -1, a), at(u, 1, a), at(u, 1, n), at(u, -1, n), 1);
  }
  for (let i = 0; i < 8; i++) { const k = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]; if (k[0] * k[1] * k[2] > 0) tri(pt(k, 0), pt(k, 1), pt(k, 2), 1); else tri(pt(k, 0), pt(k, 2), pt(k, 1), 1); }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('aWear', new Float32BufferAttribute(W, 1));
  g.computeVertexNormals();
  return g;
}

/** A tube through pts [[x, y, z, r], …], closed to a point at its last one. aRoot = 0 at the root … 1 at the tip. */
export function tube(pts, sides) {
  const P = [], T = [], I = [], n = pts.length;
  _c.set(0.3, 1, 0.2).normalize();
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    _v.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    if (i === 0 && Math.abs(_v.dot(_c)) > 0.9) _c.set(1, 0.1, 0.3).normalize();
    _a.crossVectors(_c, _v).normalize(); _b.crossVectors(_v, _a);
    for (let k = 0; k < sides; k++) { const w = k / sides * Math.PI * 2, c = Math.cos(w) * p[3], s = Math.sin(w) * p[3]; P.push(p[0] + _a.x * c + _b.x * s, p[1] + _a.y * c + _b.y * s, p[2] + _a.z * c + _b.z * s); T.push(i / (n - 1)); }
  }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < sides; k++) { const o = i * sides, k1 = (k + 1) % sides; I.push(o + k, o + k1, o + sides + k1, o + k, o + sides + k1, o + sides + k); }
  const e = (n - 1) * sides, q = pts[n - 1];
  P.push(q[0], q[1], q[2]); T.push(1);
  for (let k = 0; k < sides; k++) I.push(e + k, e + (k + 1) % sides, n * sides);
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('aRoot', new Float32BufferAttribute(T, 1)); g.setIndex(I);
  g.computeVertexNormals();
  return g;
}

function packOne(T, i, s) { for (let k = 0; k < STRIDE; k++) T[i * STRIDE + k] = s.v[k] || 0; }
/** The shapes as the packed table T. */
function pack(S) {
  const T = new Float64Array(S.length * STRIDE);
  S.forEach((s, i) => packOne(T, i, s));
  return T;
}

/** Bounds of the melted-in shapes: [x, y, z, x, y, z]. */
function bounds(T, A) {
  const o = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
  const put = (i, c, e) => { o[i] = Math.min(o[i], c - e); o[i + 3] = Math.max(o[i + 3], c + e); };
  for (const s of A) for (let i = 0; i < 3; i++) {
    const c = T[s + 1 + i];
    if (T[s] === CONE) { put(i, c, T[s + 7]); put(i, c + T[s + 4 + i] * T[s + 9], T[s + 8]); continue; }
    const a = T[s + 8 + i], b = T[s + 11 + i], d = T[s + 14 + i];
    put(i, c, T[s] === ELL ? Math.hypot(a / T[s + 4], b / T[s + 5], d / T[s + 6]) : Math.abs(a) * T[s + 4] + Math.abs(b) * T[s + 5] + Math.abs(d) * T[s + 6]);
  }
  return o;
}

/**
 * Surface nets of one group at cell size h → { nv, P, N, K, Q, L }: vertices, normals, curvature, quads, and L[i] = the shapes near
 * vertex i. own = the group's { a, c, p } (adds, cuts, paints), all = everybody's { a, c } (contact shading). A generator.
 */
function* net(T, own, all, h) {
  const bb = bounds(T, own.a), pad = h * 2.01, x0 = bb[0] - pad, y0 = bb[1] - pad, z0 = bb[2] - pad;
  const bx = Math.ceil((bb[3] + pad - x0) / h / B) + 1, by = Math.ceil((bb[4] + pad - y0) / h / B) + 1, bz = Math.ceil((bb[5] + pad - z0) / h / B) + 1;
  const nx = bx * B, ny = by * B, nz = bz * B, sy = nx, sz = nx * ny, A = own.a, R = h * B * 0.5 * Math.sqrt(3);   // R: half a block's diagonal
  const F = new Float32Array(nx * ny * nz), lists = new Array(bx * by * bz).fill(null), live = new Uint8Array(bx * by * bz);
  let load = 0;                                                    // work since the last yield: a block the surface may cross costs as much as a dozen others
  yield;
  for (let k = 0; k < bz; k++) for (let j = 0; j < by; j++) {
    for (let i = 0; i < bx; i++) {
      if (load > 23) { load = 0; yield; }
      load++;
      const cx = x0 + (i * B + 1.5) * h, cy = y0 + (j * B + 1.5) * h, cz = z0 + (k * B + 1.5) * h, o = (k * B * ny + j * B) * nx + i * B, n = (k * by + j) * bx + i;
      let d = 1e9, dm = 1e9;                                       // the field at the block's centre: can the surface pass through it?
      for (let a = 0; a < A.length; a++) { const s = A[a], e = T[s + D_] = dist(T, s, cx, cy, cz), l = T[s + K_], q = l - Math.abs(d - e); if (e < dm) dm = e; d = d < e ? d : e; if (q > 0) d -= q * q / (4 * l); }
      let L = null;
      if (d < R * 1.3) {
        const c = own.c.filter((s) => dist(T, s, cx, cy, cz) < R * 1.3 + T[s + K_]);
        if (d > -R * 1.3 || c.length) L = { a: A.filter((s) => T[s + D_] < Math.min(dm + R * 1.6, R * 1.15) + T[s + K_]), c, p: null, far: null, cx, cy, cz };
      }
      if (L === null) { for (let c = 0; c < B; c++) for (let b = 0; b < B; b++) F.fill(d, o + c * sz + b * sy, o + c * sz + b * sy + B); continue; }
      for (let c = 0; c < B; c++) for (let b = 0; b < B; b++) for (let a = 0; a < B; a++) F[o + c * sz + b * sy + a] = field(T, L, x0 + (i * B + a) * h, y0 + (j * B + b) * h, z0 + (k * B + c) * h);
      lists[n] = L; load += 12;
      for (let q = 0; q < 8; q++) if (i >= (q & 1) && j >= ((q >> 1) & 1) && k >= (q >> 2)) live[n - (q & 1) - ((q >> 1) & 1) * bx - (q >> 2) * bx * by] = 1;   // its cells, and the cells that reach into it
    }
  }
  yield;
  // one vertex per cell the surface crosses, at the mean of its edge crossings; one quad per grid edge it crosses
  const P = [], Q = [], LV = [], V = new Int32Array(nx * ny * nz).fill(-1), cv = new Float32Array(8), near = [];
  for (let n = 0; n < live.length; n++) if (live[n]) near.push(n);
  yield;
  const each = (n, f) => {
    const i = n % bx, j = (n / bx | 0) % by, k = n / (bx * by) | 0, a1 = Math.min(i * B + B, nx - 1), b1 = Math.min(j * B + B, ny - 1), c1 = Math.min(k * B + B, nz - 1);
    for (let c = k * B; c < c1; c++) for (let b = j * B; b < b1; b++) for (let a = i * B; a < a1; a++) f((c * ny + b) * nx + a, a, b, c);
  };
  const cell = (o, a, b, c) => {
    let mask = 0;
    for (let q = 0; q < 8; q++) if ((cv[q] = F[o + (q & 1) + ((q >> 1) & 1) * sy + (q >> 2) * sz]) < 0) mask |= 1 << q;
    if (mask === 0 || mask === 255) return;
    let px = 0, py = 0, pz = 0, n = 0;
    for (let p = 0; p < 8; p++) for (let e = 1; e < 8; e <<= 1) {
      const q = p | e;
      if (q === p || ((mask >> p) & 1) === ((mask >> q) & 1)) continue;
      const t = cv[p] / (cv[p] - cv[q]);
      px += (p & 1) + (e === 1 ? t : 0); py += ((p >> 1) & 1) + (e === 2 ? t : 0); pz += (p >> 2) + (e === 4 ? t : 0); n++;
    }
    V[o] = LV.length;
    P.push(x0 + (a + px / n) * h, y0 + (b + py / n) * h, z0 + (c + pz / n) * h);
    LV.push(null);
  };
  const quad = (p, q, r, s, f) => { if (p < 0 || q < 0 || r < 0 || s < 0) return; if (f) Q.push(p, q, r, s); else Q.push(p, s, r, q); };
  const faces = (o, a, b, c) => {
    const v = F[o] < 0;
    if (b > 0 && c > 0 && v !== F[o + 1] < 0) quad(V[o - sy - sz], V[o - sz], V[o], V[o - sy], v);
    if (a > 0 && c > 0 && v !== F[o + sy] < 0) quad(V[o - 1 - sz], V[o - 1], V[o], V[o - sz], v);
    if (a > 0 && b > 0 && v !== F[o + sz] < 0) quad(V[o - 1 - sy], V[o - sy], V[o], V[o - 1], v);
  };
  for (let n = 0; n < near.length; n++) { each(near[n], cell); if ((n & 15) === 15) yield; }
  for (let n = 0; n < near.length; n++) { each(near[n], faces); if ((n & 31) === 31) yield; }
  // five samples at each vertex: its distance to the true surface (it moves there), the smooth normal and the curvature
  const nv = LV.length, X = new Float32Array(P), N = new Float32Array(nv * 3), K = new Float32Array(nv), e = h * 0.8 / Math.sqrt(3), mx = h * 0.6, whole = { a: A, c: own.c, p: own.p, far: all, cx: 0, cy: 0, cz: 0 };
  yield;
  for (let i = 0; i < nv; i++) {
    const x = X[i * 3], y = X[i * 3 + 1], z = X[i * 3 + 2];
    const L = LV[i] = lists[(((z - z0) / h / B | 0) * by + ((y - y0) / h / B | 0)) * bx + ((x - x0) / h / B | 0)] || whole;
    const f0 = field(T, L, x, y, z), f1 = field(T, L, x + e, y - e, z - e), f2 = field(T, L, x - e, y - e, z + e), f3 = field(T, L, x - e, y + e, z - e), f4 = field(T, L, x + e, y + e, z + e);
    const gx = f1 - f2 - f3 + f4, gy = f3 + f4 - f1 - f2, gz = f2 + f4 - f1 - f3, l = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1, d = (f0 > mx ? mx : f0 < -mx ? -mx : f0) / l;
    X[i * 3] = x - gx * d; X[i * 3 + 1] = y - gy * d; X[i * 3 + 2] = z - gz * d; N[i * 3] = gx / l; N[i * 3 + 1] = gy / l; N[i * 3 + 2] = gz / l;
    K[i] = (f1 + f2 + f3 + f4 - 4 * f0) / (e * e) * 0.055;
    if (L.far === null) {                                          // what this block's contact shading can see, and its paints
      const r = AO_REACH + R;
      L.far = { a: all.a.filter((s) => dist(T, s, L.cx, L.cy, L.cz) < r + T[s + K_] * 0.5), c: all.c.filter((s) => dist(T, s, L.cx, L.cy, L.cz) < r) };
      L.p = own.p.filter((s) => dist(T, s, L.cx, L.cy, L.cz) < R + 0.6);
    }
    if ((i & 31) === 31) yield;
  }
  return { nv, P: X, N, K, Q, L: LV };
}

const LOOK = Object.freeze({ ao: 1, aoTint: 0x2A1A20, edge: 0.5, blotch: 1, soft: 0.16, floorDark: 0.35, height: 7, eyes: 0xFFE14D, sacs: 0xC7E84B });

/**
 * Builds the sculpt's geometry. cells = { group: cell size (m) }; shapes of different groups never melt into each other (the jaw).
 * look overrides LOOK. A generator: run it to the end for { geo, glow, tris, verts, parts }.
 */
export function* meshSculpt(sc, cells, look) {
  const K = Object.assign({}, LOOK, look), S = sc.shapes, nb = sc.bones.length, T = pack(S);
  const pick = (op, g) => { const o = []; for (let i = 0; i < S.length; i++) if (S[i].op === op && (g === undefined || String(S[i].g) === g)) o.push(i * STRIDE); return o; };
  const all = { a: pick(ADD), c: pick(CUT) }, M = sc.mats.map((m) => ({ c: new Color(m.c), d: new Color(m.c2 === undefined ? m.c : m.c2), r: m.r === undefined ? 0.8 : m.r, m: m.m || 0, g: m.g || 0, n: m.n === undefined ? 0.5 : m.n, e: m.edge === undefined ? 1 : m.edge, f: m.f === undefined ? 0.3 : m.f }));
  const tint = new Color(K.aoTint), w = new Float32Array(nb), ac = new Float32Array(8), chunks = [], parts = {};   // ac: r, g, b, roughness, metalness, glow, facets, edge
  let n1 = 0, n2 = 0, o = null;
  const chunk = (nv) => { o = { nv, P: null, N: null, C: new Float32Array(nv * 3), U: new Float32Array(nv * 4), J: new Uint16Array(nv * 4), W: new Float32Array(nv * 4), I: null }; chunks.push(o); return o; };
  const mix = (m, q) => {                                          // adds material m with weight q, blotched by the two noises
    const t = clamp01(0.5 + (n1 * 1.5 + n2 * 0.35) * m.n * K.blotch);
    ac[0] += (m.c.r + (m.d.r - m.c.r) * t) * q; ac[1] += (m.c.g + (m.d.g - m.c.g) * t) * q; ac[2] += (m.c.b + (m.d.b - m.c.b) * t) * q;
    ac[3] += m.r * q; ac[4] += m.m * q; ac[5] += m.g * q; ac[6] += m.f * q; ac[7] += m.e * q;
  };
  /** Contact shading at a point: how much of the way out along the normal is blocked by the body (near list, far list), and the ground at the feet. */
  const occlude = (L, far, x, y, z, nx, ny, nz) => {
    const a = 1 - field(T, L, x + nx * 0.08, y + ny * 0.08, z + nz * 0.08) / 0.08, b = 1 - field(T, L, x + nx * 0.3, y + ny * 0.3, z + nz * 0.3) / 0.3, c = 1 - field(T, far, x + nx * AO_REACH, y + ny * AO_REACH, z + nz * AO_REACH) / AO_REACH;
    return Math.max(0, 1 - ((a > 0 ? a : 0) + (b > 0 ? b : 0) * 0.8 + (c > 0 ? c : 0) * 0.75) * 0.46 * K.ao) * (0.55 + 0.45 * clamp01(y / 1.1 + 0.25));
  };
  /** Writes vertex i: the shaded colour goes toward a warm dark tint, never to black. */
  const put = (i, ao, dark) => {
    const k = Math.min(1, (1 - ao) * 0.95 + dark) * (1 - ac[5]), C = o.C, U = o.U;
    C[i * 3] = ac[0] * (1 - k + tint.r * 1.5 * k); C[i * 3 + 1] = ac[1] * (1 - k + tint.g * 1.5 * k); C[i * 3 + 2] = ac[2] * (1 - k + tint.b * 1.5 * k);
    U[i * 4] = ac[3]; U[i * 4 + 1] = ac[4]; U[i * 4 + 2] = ac[5]; U[i * 4 + 3] = ac[6];
  };
  for (const g of Object.keys(cells)) {
    const own = { a: pick(ADD, g), c: pick(CUT, g), p: pick(PAINT, g) };
    if (!own.a.length) continue;
    const r = yield* net(T, own, all, cells[g]);
    chunk(r.nv); o.P = r.P; o.N = r.N;
    for (let i = 0; i < r.nv; i++) {
      const x = r.P[i * 3], y = r.P[i * 3 + 1], z = r.P[i * 3 + 2], L = r.L[i], A = L.a;
      n1 = noise(x * 1.1 + 7, y * 1.1, z * 1.1) * 0.6 + noise(x * 2.9, y * 2.9 + 3, z * 2.9) * 0.4; n2 = noise(x * 7.3, y * 7.3, z * 7.3 + 5);
      let dm = 1e9, ws = 0;
      for (let a = 0; a < A.length; a++) { const e = T[A[a] + D_] = dist(T, A[a], x, y, z); if (e < dm) dm = e; }
      ac.fill(0); w.fill(0);
      for (let a = 0; a < A.length; a++) {
        const s = A[a], u = dm - T[s + D_], sh = T[s + SHARP_];
        if (u > -4.6 * sh) { const q = Math.exp(u / sh); mix(M[T[s + MAT_]], q); ws += q; }
        if (u > -3.9 * K.soft) w[T[s + BONE_]] += Math.exp(u / K.soft);
      }
      for (let q = 0; q < 8; q++) ac[q] /= ws;
      for (const s of L.p) {
        const q = clamp01(0.5 - (dist(T, s, x, y, z) + (n1 * 0.55 + n2 * 0.45) * T[s + RAG_]) / Math.max(T[s + K_], 0.02));
        if (q > 0) { for (let k = 0; k < 8; k++) ac[k] *= 1 - q; mix(M[T[s + MAT_]], q); }
      }
      // curvature: worn, lighter ridges and dark creases
      const lap = r.K[i], ridge = clamp01((lap - 0.35) * 0.9) * ac[7] * K.edge * 0.6, lift = 1 - K.floorDark * (1 - Math.min(1, y / (K.height * 0.75))), lum = (ac[0] + ac[1] + ac[2]) / 3 * 0.9 + 0.02;
      for (let k = 0; k < 3; k++) ac[k] = ac[k] * lift * (1 + ridge * 0.6) + lum * ridge;
      put(i, occlude(L, L.far, x, y, z, r.N[i * 3], r.N[i * 3 + 1], r.N[i * 3 + 2]), clamp01(-lap * 0.8) * 0.35);
      let b1 = 0, b2 = -1;
      for (let b = 1; b < nb; b++) if (w[b] > w[b1]) b1 = b;
      for (let b = 0; b < nb; b++) if (b !== b1 && w[b] > 0.06 * w[b1] && (b2 < 0 || w[b] > w[b2])) b2 = b;
      const q = b2 < 0 ? 1 : w[b1] / (w[b1] + w[b2]);
      o.J[i * 4] = b1; o.J[i * 4 + 1] = b2 < 0 ? 0 : b2; o.W[i * 4] = q; o.W[i * 4 + 1] = 1 - q;
      if ((i & 15) === 15) yield;
    }
    const P = r.P, Q = r.Q, I = o.I = new Uint16Array(Q.length * 1.5), gap = (a, b) => (P[a * 3] - P[b * 3]) ** 2 + (P[a * 3 + 1] - P[b * 3 + 1]) ** 2 + (P[a * 3 + 2] - P[b * 3 + 2]) ** 2;
    for (let i = 0, k = 0; i < Q.length; i += 4) {                 // each quad is split along its shorter diagonal: clean facets
      const a = Q[i], b = Q[i + 1], c = Q[i + 2], d = Q[i + 3], f = gap(a, c) <= gap(b, d);
      I[k++] = f ? a : b; I[k++] = f ? b : c; I[k++] = f ? c : d; I[k++] = f ? a : b; I[k++] = f ? c : d; I[k++] = f ? d : a;
      if ((i & 8191) === 8188) yield;
    }
    parts[g] = I.length / 3;
    yield;
  }
  // crisp pieces: flat facets, light bevels, the body's contact shading where they touch it
  for (const p of sc.pieces) {
    const g = p.g, pos = g.attributes.position, nrm = g.attributes.normal, wear = g.attributes.aWear, root = g.attributes.aRoot, m = M[p.mat], nv = pos.count;
    chunk(nv); o.P = new Float32Array(nv * 3); o.N = new Float32Array(nv * 3); o.I = g.index ? Uint16Array.from(g.index.array) : Uint16Array.from({ length: nv }, (_, i) => i);
    _n3.getNormalMatrix(p.m); g.computeBoundingSphere(); _v.copy(g.boundingSphere.center).applyMatrix4(p.m);
    const x = _v.x, y = _v.y, z = _v.z, r = g.boundingSphere.radius + AO_REACH, L = { a: all.a.filter((s) => dist(T, s, x, y, z) < r), c: all.c.filter((s) => dist(T, s, x, y, z) < r) };
    for (let i = 0; i < nv; i++) {
      _v.fromBufferAttribute(pos, i).applyMatrix4(p.m).toArray(o.P, i * 3); _a.fromBufferAttribute(nrm, i).applyMatrix3(_n3).normalize().toArray(o.N, i * 3);
      n1 = noise(_v.x * 1.7, _v.y * 1.7 + 9, _v.z * 1.7); n2 = noise(_v.x * 6, _v.y * 6, _v.z * 6);
      ac.fill(0); mix(m, 1);
      const k = wear ? wear.getX(i) * p.wear * 0.55 : 0, t = root && p.root ? 0.45 + 0.55 * root.getX(i) : 1;
      for (let c = 0; c < 3; c++) ac[c] = (ac[c] * (1 + k) + 0.05 * k) * t;
      if (t < 0.1) ac[3] = ac[4] = 1;                              // the black inside of hollow armour (aRoot below 0): black metal, so the light of his own core does not shine on it either
      put(i, occlude(L, L, _v.x, _v.y, _v.z, _a.x, _a.y, _a.z), 0);
      o.J[i * 4] = p.bone; o.W[i * 4] = 1;
      if ((i & 31) === 31) yield;
    }
    g.dispose();
    yield;
  }
  const geo = yield* join(chunks, { P: ['position', 3], N: ['normal', 3], C: ['color', 3], U: ['aSurf', 4], J: ['skinIndex', 4], W: ['skinWeight', 4] });
  yield;
  return { geo, glow: yield* glowGeometry(sc, K), tris: geo.index.count / 3, verts: geo.attributes.position.count, parts };
}

/** Runs a form (a generator function that returns { sc, cells, look, … }) and the mesher, cells × scale. Returns { A: the form, geo, glow, tris, verts, parts }. */
export function* sculptForm(form, scale) {
  const A = yield* form(), cells = {};
  for (const g in A.cells) cells[g] = A.cells[g] * (scale || 1);
  return Object.assign({ A }, yield* meshSculpt(A.sc, cells, A.look));
}

/** The chunks' arrays end to end as one indexed geometry (a generator). */
function* join(chunks, names) {
  let nv = 0, ni = 0;
  for (const c of chunks) { nv += c.nv; ni += c.I.length; }
  const geo = new BufferGeometry(), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  for (const k of Object.keys(names)) {
    const n = names[k][1], a = new (chunks[0][k].constructor)(nv * n);
    let at = 0;
    for (const c of chunks) { a.set(c[k], at); at += c[k].length; }
    geo.setAttribute(names[k][0], new BufferAttribute(a, n));
    yield;
  }
  let v = 0, i = 0;
  for (const c of chunks) { for (let k = 0; k < c.I.length; k++) { I[i++] = c.I[k] + v; if ((k & 16383) === 16383) yield; } v += c.nv; }
  geo.setIndex(new BufferAttribute(I, 1));
  return geo;
}

/** The glowing pieces as one skinned geometry; aGlow = 0 eyes, 1 sacs, 2 core (models.js bossGlowMaterial: brightness per group; the core's colour is there too, so its vertices are white). It is unlit: a boil gets its roundness here. A generator. */
function* glowGeometry(sc, K) {
  const chunks = [], KIND = { eyes: 0, sacs: 1, core: 2 }, COL = [new Color(K.eyes), new Color(K.sacs), new Color(1, 1, 1)];
  for (const q of sc.glows) {
    const g = q.g || new SphereGeometry(1, q.seg, Math.max(5, q.seg * 0.7 | 0)), pos = g.attributes.position, nrm = g.attributes.normal, nv = pos.count;
    const o = { nv, P: new Float32Array(nv * 3), N: new Float32Array(nv * 3), C: new Float32Array(nv * 3), A: new Float32Array(nv).fill(KIND[q.kind]), J: new Uint16Array(nv * 4), W: new Float32Array(nv * 4), I: g.index ? g.index.array : Uint16Array.from({ length: nv }, (_, i) => i) };
    _n3.getNormalMatrix(q.m);
    for (let i = 0; i < nv; i++) { _a.fromBufferAttribute(pos, i).applyMatrix4(q.m).toArray(o.P, i * 3); _b.fromBufferAttribute(nrm, i).applyMatrix3(_n3).normalize().toArray(o.N, i * 3); COL[KIND[q.kind]].toArray(o.C, i * 3); if (q.kind === 'sacs') { const s = 0.62 + 0.46 * Math.max(0, _b.x * -0.42 + _b.y * 0.71 + _b.z * 0.57); for (let k = 0; k < 3; k++) o.C[i * 3 + k] *= s; } o.J[i * 4] = q.bone; o.W[i * 4] = 1; }
    g.dispose();
    chunks.push(o);
    yield;
  }
  return yield* join(chunks, { P: ['position', 3], N: ['normal', 3], C: ['color', 3], A: ['aGlow', 1], J: ['skinIndex', 4], W: ['skinWeight', 4] });
}
