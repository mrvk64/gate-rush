// js/scenes.js — ctx.scenes, 1.9.0: short films between two parts of the journey. The game plays them itself, with its own road, army, light and sky, led by a
// score (FILMS): light tables, two camera poses, lines of text. No video, no new shader program, no extra draw call; nothing is allocated while one plays.
//
// A film plays once: over the win of level `after` (level.finish: stars, coins and the next level are saved by then; its end or a skip calls finish again, which
// shows the results), or on the title when that level is already behind the player (an update; the app was closed in the middle). Seen = the hint `hint` in the
// save, set when it ended or was skipped.
//
// The clock is the theatre clock: a pause or a hidden tab stops it. However a film ends, it ends in the exact state of the place it leads to (end).
// Events: 'scene:start' { title, lines }, 'scene:line' { n }, 'scene:dawn', 'scene:end' { title } (ui shows bars, lines and the skip button; a cue sounds).
import { Vector3 } from 'three';
import { clamp, lerp, smoothstep, warnOnce } from './util.js';
import { DISTRICTS, NIGHT_DISTRICTS, STRINGS } from './data.js';

/** A district's table with other values laid over it. */
function lay(d, o) {
  const r = { ...d };
  for (const k in o) { const v = o[k]; r[k] = v && typeof v === 'object' && !Array.isArray(v) ? lay(d[k], v) : v; }
  return r;
}

const FROST = NIGHT_DISTRICTS[5], BLOOM = DISTRICTS[6];
// black, and only the stars: the same values over both places, so nobody sees one become the other
const DARK = {
  sky: { zenith: 0x02040A, upper: 0x04070F, horizon: 0x060914, glow: 0x070A15, disc: { boost: 0, haloWide: 0, haloTight: 0, azimuthDeg: 3, elevationDeg: -5 }, horizonWarm: 0,
         cloud: { opacity: 0 }, stars: { density: 0.012, gain: 0.8 }, skyline: { lit: 0 } },
  fog: { color: 0x04060C, near: 20 }, sun: { intensity: 0, offset: [6, 9, -38], titleAzimuthDeg: 0 }, hemi: { sky: 0x1A2440, ground: 0x05060A, intensity: 0.06, title: 0.06 },
  exposure: 1, bloom: { strength: 0.5 }, weather: { opacity: 0 }, men: [0, 0, 0, 0, 0.5],
};
const SUN_EDGE = [0.9974, 0.9981];   // a big morning sun: 3.5 degrees from its middle to its edge
const WET = { roughness: 0.7, puddles: 0.42, puddleRoughness: 0.4 };   // the snow has melted: the road shines, the sun lies in its puddles

/**
 * The score. Seconds; `lead`: on the title the first picture stands that much longer (the loading screen leaves meanwhile). out: the torches go out one after
 * another; black: the picture goes black, is black, comes back (4 times); cut: in the black the place changes. light: [second, table] stops, straight blends
 * between them (men: the rim light on the soldiers, r g b, the light on their helmets, the depth of all shadows). lines: the seconds of the text's lines, the last
 * one takes them away. cam: portrait and landscape, each the first and the last pose of one slow climb (rise) with the sun: [x, y, metres behind the last row,
 * look x, look y, the depth every army counts as at least: a small one is seen whole, with its shadows]; in / back: from and to the game's own camera.
 */
export const FILMS = [{
  hint: 'scene.morning', after: 60, to: 6, place: 5, seconds: 5.8, lead: 0.8,
  out: [0.05, 0.7], black: [0.55, 0.85, 1.05, 1.35], cut: 0.95, road: 4, lines: [1.35, 2.45, 4.3], text: STRINGS.scene.morning,
  open: FROST,
  openTitle: lay(FROST, { hemi: { sky: 0x4A5C8C, ground: 0x1A1C28, intensity: 0.7, title: 0.7 }, sun: { intensity: 0.9 }, road: { puddles: 0 } }),   // the title's moon would flash in them
  light: [
    [0.95, lay(FROST, { ...DARK, sun: { intensity: 0 }, road: { puddles: 0 } })],   // the moon goes out where it stands: no shadow sweeps round
    [0.95, lay(BLOOM, { ...DARK, road: WET })],
    [1.6, lay(BLOOM, {
      sky: { zenith: 0x0A1438, upper: 0x1B2E66, horizon: 0x6A5098, glow: 0xE07888, stops: [0.6, 0.24, 0.07, 0], disc: { boost: 0, haloWide: 0.05, haloTight: 0.1, color: 0xE87890, azimuthDeg: 3, elevationDeg: -3, edge: SUN_EDGE },
             horizonWarm: 0.6, cloud: { opacity: 0.16 }, stars: { density: 0.012, gain: 0.5 } },
      fog: { color: 0x3A2C58, near: 30 }, road: WET, sun: { color: 0xFF8A70, intensity: 0.2, offset: [3, 8, -39] }, hemi: { sky: 0x5060A0, ground: 0x2A2438, intensity: 0.35, title: 0.35 },
      weather: { opacity: 0.4, gain: 0.3 }, men: [0.16, 0.08, 0.12, 0, 0.5] })],
    [2.4, lay(BLOOM, {
      sky: { zenith: 0x2A3C88, upper: 0x8060A4, horizon: 0xF07C78, glow: 0xFF9448, stops: [0.6, 0.22, 0.06, 0], disc: { boost: 0.9, haloWide: 0.1, haloTight: 0.2, color: 0xFF9850, azimuthDeg: 3, elevationDeg: 0.8, edge: SUN_EDGE },
             horizonWarm: 0.6, cloud: { opacity: 0.5 } },
      fog: { color: 0xA86488, near: 34 }, road: WET, sun: { color: 0xFF9060, intensity: 1, offset: [3, 8, -39] }, hemi: { sky: 0xA080C8, ground: 0x5A4058, intensity: 0.9, title: 0.9 },
      weather: { opacity: 0.85, gain: 0.6 }, men: [0.62, 0.26, 0.14, 0.02, 0.5] })],
    [3.5, lay(BLOOM, {
      sky: { zenith: 0x3A6CC8, upper: 0x8CA0E4, horizon: 0xFFA070, glow: 0xFFAC48, stops: [0.6, 0.2, 0.05, 0], disc: { boost: 1, haloWide: 0.1, haloTight: 0.2, color: 0xFFB060, azimuthDeg: 3, elevationDeg: 4.6, edge: SUN_EDGE },
             horizonWarm: 0.6, cloud: { opacity: 0.45 } },
      fog: { color: 0xE09A98, near: 44 }, road: WET, sun: { color: 0xFFBE80, intensity: 2.2, offset: [3, 9, -38] }, hemi: { sky: 0xD8B8E0, ground: 0x907868, intensity: 1.7, title: 1.7 },
      men: [0.6, 0.38, 0.2, 0.06, 0.6] })],
    [4.5, lay(BLOOM, {
      sky: { zenith: 0x2470D8, upper: 0x5A9CF0, horizon: 0xFFD8B8, glow: 0xFFD498, stops: [0.55, 0.18, 0.045, 0], disc: { boost: 0.8, haloWide: 0.08, haloTight: 0.15, color: 0xFFC870, azimuthDeg: 4, elevationDeg: 6.2, edge: SUN_EDGE },
             horizonWarm: 0.45, cloud: { opacity: 0.25 } },
      fog: { color: 0xDE9CA6, near: 56 }, road: { roughness: 0.82, puddles: 0.12, puddleRoughness: 0.75 }, sun: { color: 0xFFDCB0, intensity: 2.9, offset: [3.5, 10, -30] }, hemi: { sky: 0xD4D0EC, ground: 0xA09880, intensity: 1.95, title: 1.95 }, men: [0.4, 0.3, 0.2, 0.1, 0.75] })],
    [5.1, lay(BLOOM, {
      sky: { zenith: 0x1C6AD4, upper: 0x4692F4, horizon: 0xE4BEF0, glow: 0xFFD0DC, disc: { boost: 0.9, haloWide: 0.08, haloTight: 0.15, color: 0xFFE8C0, azimuthDeg: 7, elevationDeg: 16, edge: SUN_EDGE }, horizonWarm: 0.35, cloud: { opacity: 0.25 } },
      fog: { color: 0xDA98A9, near: 60 }, sun: { color: 0xFFE6C4, offset: [3.5, 10.5, -22] }, hemi: { sky: 0xD4DAF0, ground: 0xA2A084, intensity: 2, title: 2 }, men: [0.34, 0.27, 0.19, 0.1, 0.85] })],
    [5.7, BLOOM],
  ],
  cam: { in: [0, 1.05], rise: [1.4, 4.4], back: [4.1, 5.7], portrait: [[0, 1.9, 3.6, 0, 4.6, 6.4], [0, 4.4, 5.6, 0, 1.6, 7.4]], landscape: [[0, 1.9, 3.2, 0, 3.6, 6.4], [0, 4.6, 6, 0, 2.2, 8.6]] },
}];

const HOLD_FIRE = { shot: () => false };   // weapons.setPolicy: nobody shoots any more
const LOOK_Z = -40, SKIP_FROM_S = 0.4;   // skip: not in the first moment, the last tap of a fight would hit it
const P_START = { title: false, lines: null }, P_LINE = { n: 0 }, P_END = { title: false };

export class Scenes {
  constructor(ctx) {
    this.ctx = ctx;
    this.film = null;          // the one that plays
    this.title = false;        // … on the title
    this._t0 = 0.5; this._from = 0.5; this._u = 0.5;
    this._cut = false; this._lines = 0;
    this._stops = null; this._i = 0;
    this._pos = new Vector3(); this._look = new Vector3();
    this._own = new Float64Array(5);   // `men` as the game has them
  }

  init() { return this; }

  get on() { return this.film !== null; }

  /** The film that is due and not seen yet, or null: at the win of `level`, or on the title of a player whose highest opened level it is. */
  next(level, title) {
    const save = this.ctx.save;
    for (let i = 0; i < FILMS.length; i++) if ((title ? level > FILMS[i].after : level === FILMS[i].after) && !save.hintDone(FILMS[i].hint)) return FILMS[i];
    return null;
  }

  /** Starts a film. False when it cannot: a film never stands in the way, it counts as seen then. */
  play(F, title) {
    try { this._start(F, title); } catch (err) { this._fail(F, err); }
    return this.on;
  }

  _fail(F, err) {
    warnOnce('scenes', 'no film: ' + (err && err.message));
    this.ctx.save.markHint(F.hint);
    this.cancel();
  }

  _start(F, title) {
    const ctx = this.ctx, R = ctx.render;
    this._from = title ? -F.lead : 0;
    this._t0 = ctx.time.theatre;
    this._cut = false; this._lines = 0; this._i = 0;
    const M = ctx.models._look, c = M.uRimColor.value, men = this._own;
    men[0] = c.x; men[1] = c.y; men[2] = c.z; men[3] = M.uTopFill.value; men[4] = 1;
    this.film = F; this.title = title;
    const L = this._stops = [], stop = (s, d) => L.push({ t: s, light: R.filmLight(d), men: d.men || men });
    stop(F.out[0], title ? F.openTitle : F.open);
    for (let i = 0; i < F.light.length; i++) stop(F.light[i][0], F.light[i][1]);
    if (title) { R.idleCamera(true, true); ctx.squad.stand(); }   // the first picture stands: nothing swings or pops up when the loading screen leaves
    else { const W = ctx.weapons; if (W.weapon) W.reset(); W.setPolicy(HOLD_FIRE); }   // the last bullets fly out
    R.filming = true;
    P_START.title = title; P_START.lines = F.text;
    ctx.events.emit('scene:start', P_START);
  }

  /** Seconds of the film. */
  get _t() { return this._from + (this.ctx.time.theatre - this._t0) / 1000; }

  /** Every frame, before the camera (render.update). */
  update() {
    const F = this.film;
    if (!F) return;
    const t = this._t;
    if (this.title && t >= F.seconds) { this.end(); return; }
    try { this._frame(F, t); } catch (err) { warnOnce('scenes', 'the film stopped: ' + (err && err.message)); this.end(); }
  }

  _frame(F, t) {
    const ctx = this.ctx, R = ctx.render, N = R.night;
    if (N.on) N.dim((t - F.out[0]) / (F.out[1] - F.out[0]));
    if (!this._cut && t >= F.cut) this._change(F);
    const L = this._stops;
    while (this._i < L.length - 2 && t >= L[this._i + 1].t) this._i++;
    const a = L[this._i], b = L[this._i + 1], k = clamp((t - a.t) / Math.max(1e-3, b.t - a.t), 0, 1), B = F.black;
    R.mixDistrict(a.light, b.light, k);
    this._men(a.men, b.men, k);
    // the camera: sinks behind the last men while the torches go out, climbs with the sun, and on to where the game wants it
    const C = F.cam;
    this._u = smoothstep(C.rise[0], C.rise[1], t);
    const w = t < C.in[1] ? smoothstep(C.in[0], C.in[1], t) : 1 - smoothstep(C.back[0], C.back[1], t);
    this._pos.set(this._at(C, 0), this._at(C, 1), clamp(ctx.world.squadDepth, this._at(C, 5), 14) + this._at(C, 2));
    this._look.set(this._at(C, 3), this._at(C, 4), LOOK_Z);
    R.shot(this._pos, this._look, w, t < B[2] ? clamp((t - B[0]) / (B[1] - B[0]), 0, 1) : clamp((B[3] - t) / (B[3] - B[2]), 0, 1), 0);
    if (this._lines < F.lines.length && t >= F.lines[this._lines]) { P_LINE.n = this._lines++; ctx.events.emit('scene:line', P_LINE); }
  }

  /** Value i of the camera's pose now: along the climb, for this shape of the screen. */
  _at(C, i) { const P = C.portrait, W = C.landscape; return lerp(lerp(P[0][i], P[1][i], this._u), lerp(W[0][i], W[1][i], this._u), this.ctx.render.wide); }

  /** `men` between two tables. */
  _men(a, b, k) {
    const M = this.ctx.models._look;
    M.uRimColor.value.set(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k));
    M.uTopFill.value = lerp(a[3], b[3], k);
    this.ctx.render.shade = lerp(a[4], b[4], k);
  }

  /** In the black: the other place, the soldiers in the middle of the road, the night's own lights and what is left of the fight put away. */
  _change(F) {
    const ctx = this.ctx;
    this._cut = true;
    ctx.render.night.rest();
    if (!this.title) { ctx.fx.reset(); ctx.boss.reset(); }
    ctx.render.setDistrict(DISTRICTS[F.to], 0);
    ctx.input.targetX = 0;
    ctx.events.emit('scene:dawn', P_LINE);
  }

  /** A tap, a click or a key: the film ends at once in its last picture. False when it does not listen (yet). */
  skip() {
    if (!this.film || this.ctx.state.is('paused') || this._t - this._from < SKIP_FROM_S) return false;
    if (this.title) this.end(); else this.ctx.level.finish(true);
    return true;
  }

  /** It is over: the last picture, seen. */
  end() {
    const F = this.film, ctx = this.ctx;
    if (!F) return;
    if (!this._cut) this._change(F);
    ctx.render.setDistrict(DISTRICTS[F.to], 0);
    ctx.save.markHint(F.hint);
    this.cancel();
    if (this.title) ctx.level.arrive(DISTRICTS[F.to]);
  }

  /** The run or the title it played over is left: it stops where it is, and is not seen. */
  cancel() {
    if (!this.film) return;
    this.film = null; this._stops = null;
    this._men(this._own, this._own, 0);
    this.ctx.render.filming = false;
    this.ctx.render.cancelDolly();
    P_END.title = this.title;
    this.ctx.events.emit('scene:end', P_END);
  }
}
