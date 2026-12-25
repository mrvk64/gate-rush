// js/data.js — GATE RUSH: every tunable number, colour, string and recipe.
//
// Contract: docs/ARCHITECTURE.md §8 (shapes) ← docs/GDD.md §2–§16 (values).
// Rules for this file (ARCHITECTURE §1, §14):
//   • dependency-free: imports nothing (util.js is NOT imported; the two tiny helpers it would
//     provide — round10 and a MIDI→Hz conversion — are local so levelgen/tools can import data.js
//     from node with zero side effects).
//   • every export is deep-frozen at module load (plain objects and arrays; RegExp and function
//     values are left as they are — functions are allowed as values: effect/fmt/bossCoins/
//     levelBonus/s0Assumed/upgradeCost and the STRINGS templates).
//   • every id string used in events, saves and scripts comes from these tables
//     (`category.key`: 'weapon.shotgun', 'gear.armor', 'troop.medic', 'boss.hulk', 'coins').
//   • keys named in ARCHITECTURE §8.1–§8.9 are final. Keys marked "extra" below were added by the
//     data owner for a consuming module (render / models / ui / audio) so that no module needs a
//     literal tuning number; they never change a contract key's meaning.
//
// Table of contents (search for "// ==== "):
//   WORLD SQUAD FIRE GATE_RULES | ZOMBIES LEAK_MODEL WAVE_WEIGHTS WAVE_PATTERNS WAVE_RULES LEAK_BANDS
//   BOSSES | WEAPONS GEAR TROOPS PICKUP_SCHEDULE PICKUPS | UPGRADES upgradeCost ECONOMY STARS SCORE |
//   LEVELS (LEVEL_1) | QUALITY_TIERS RENDER | PALETTE | DISTRICTS (DISTRICT_PROPS DISTRICT_RULES districtForLevel
//   districtForChunk) | MUSIC JUICE | AUDIO_CUES | HINTS STRINGS

// ---------------------------------------------------------------------------------------------
// Local helpers (no exports besides the data tables)
// ---------------------------------------------------------------------------------------------

/** Deep-freezes plain objects/arrays in place and returns the root. RegExp objects are not frozen
 *  (a frozen RegExp cannot update lastIndex) and functions are left alone. Children are frozen
 *  before their parent, so an already-frozen object (a shared reference, e.g. PALETTE.gate ===
 *  GATE_RULES.colors) can be skipped safely. */
function deepFreeze(root) {
  if (root === null || typeof root !== 'object') return root;
  if (root instanceof RegExp) return root;
  if (Object.isFrozen(root)) return root;
  const keys = Object.getOwnPropertyNames(root);
  for (let i = 0; i < keys.length; i++) {
    const v = root[keys[i]];
    if (v !== null && typeof v === 'object') deepFreeze(v);
  }
  return Object.freeze(root);
}

/** round10 (same semantics as util.round10): nearest multiple of 10. GDD §9.2 shop prices. */
function round10(v) { return Math.round(v / 10) * 10; }

/** MIDI note number → Hz (A4 = 69 = 440 Hz). Used to write musical recipes by note name. */
function hz(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }

// MIDI note constants used by AUDIO_CUES / MUSIC (GDD §13). Octave 4 = middle C (C4 = 60).
const N = {
  C3: 48, E3: 52, G3: 55, A2: 45, F2: 41, C2: 36, G2: 43, A1: 33,
  F3: 53, A3: 57, B3: 59, C4: 60, CS4: 61, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, B4: 71,
  C5: 72, CS5: 73, D5: 74, E5: 76, F5: 77, G5: 79, A5: 81, B5: 83, C6: 84, D6: 86, E6: 88, G6: 91,
};

// ==== WORLD ==================================================================================
// GDD §2 world constants; ARCHITECTURE §2.1 / §8.1. Units: metres, seconds. Forward = −Z.
export const WORLD = deepFreeze({
  step: 1 / 60,                 // fixed simulation step (GDD §2 "fixed 1/60 s")
  // round 7 (r7, perf-render:0): accumulator cap per frame = dtClampMax / step, so game time stays real time down to
  // 5 fps (was 5: game time = fps × 0.05 below 20 fps, the tester's "slow motion"); time beyond it is dropped (ARCH §2.2)
  maxSubSteps: 12,
  dtClamp: 0.05,                // frame dt clamp (s) while the sustained frame time is short: a lone hitch on a ≥ 25 fps device (1.25 × 40 ms) still advances ≤ 50 ms
  // round 7 (r7, perf-render:0): the clamp follows the sustained frame interval — clamp = clamp(dtFollow · EMA,
  // dtClamp, dtClampMax) — where EMA is the exponential mean (rate dtEmaRate per frame) of the rAF intervals of frames
  // that drew the scene (a paused or frozen-menu frame never pulls it down); an interval ≥ dtEmaCapMs (tab switch,
  // debugger, a stall) never feeds it. 60 / 30 fps: 0.05 (unchanged); 15 fps: 0.083; 10 fps: 0.125; 5 fps: 0.2 (real time)
  dtClampMax: 0.2,
  dtFollow: 1.25,
  dtEmaRate: 0.1,
  dtEmaCapMs: 1000,
  timeScaleMin: 0.25,           // slow-mo floor
  roadWidth: 8,                 // x ∈ [−4, 4]
  laneCenters: { single: [0], pair: [-2, 2], triple: [-2.7, 0, 2.7] },
  laneWidth: { single: 8, pair: 4, triple: 2.6 },
  spawnZ: -70,                  // horizon: gates, zombies, crates, coins spawn here
  despawnZ: 14,                 // recycled behind the camera
  guardOffset: 12,              // guards stand 12 m in front of their lane's gate (GDD §4.4)
  gateArmZ: -36,                // gate accepts hits from here …
  gateStopZ: -1.5,              // … until 1.5 m before the squad front
  gateCommitZ: -4,              // squad snaps to the nearer lane centre
  laneDecalZ: -10,              // lane highlight decal visible from here
  steerRange: 2.1,              // squadX ∈ ±2.1 regardless of C
  idleRoadSpeed: 6,             // title idle scene scroll speed (ARCH §4.2)
  idleGateEveryM: 60,           // decorative gate pair cadence in the title scene (ARCH §6.16)
  speed: { base: 8.0, perLevel: 0.2, cap: 12.0 },   // v(L) = min(12, 8 + 0.2·(L−1))
  bossRoadFactor: 0.35,         // road speed target during the boss (GDD §7 "lerps to 35 %")
  fog: { near: 40, far: 100, runupNear: 32 },   // render.env.setFog(runupNear, params.fogFar, 1) at the run-up (ARCH §6.16)
  // extra (round 5, r4-release issue 5): a decorative title gate sinks into the road `rate` m per metre of z once it is
  // z0Pad behind the marching title squad (z > world.squadDepth + z0Pad) and is freed once fully under it — the title rig
  // sits 1.7 m above the gate's top bar, so a gate sliding on to despawnZ crossed the camera's near field (ARCH §6.9)
  idleGateSink: { z0Pad: 0.5, rate: 2 },
  gravity: -9.8,                // extra: m/s² along +y for CPU-integrated cosmetics (fx shards)
  camera: {
    portrait: { pos: [0.4, 9.5, 11], look: [0.6, 1, -14] },     // × squadX for the x components
    landscape: { pos: [0.4, 10.5, 13], look: [0.6, 1, -16] },
    hFovDeg: { portrait: 27.05, landscape: 68.6 },             // constant horizontal FOV per preset
    fovClamp: { portrait: [45, 75], landscape: [42, 55] },     // derived vertical FOV clamp (deg); landscape floor 42 (= 16:9) so ultra-wide windows keep the squad in frame (VIS-3)
    portraitBelow: 0.9,                                        // aspect < 0.9 → portrait preset
    near: 0.5, far: 160,
    followRate: 5,                                             // x lerp 1 − exp(−5·dt)
    lookRate: 7,                                               // look-at x lerp 1 − exp(−7·dt)
    presetTween: 0.3,                                          // s, preset switch tween
    // extra (VIS-3): count-driven dolly — camera z / y += z / y · clamp(√V − √ref, 0, maxS) (V = visible soldiers), eased
    // over `seconds`; look-at unchanged. Round-2 QA VIS-19: z 0.4 → 0.53, y 0.1 → 0.165, maxS 8 → 11 (the 300-slot
    // capacity), i.e. ≈ 1 m further back and 0.5 m higher at V = 200 (squad depth ≈ 6.5 m), so the whole formation stays on screen
    countDolly: { ref: 40, z: 0.53, y: 0.165, maxS: 11, seconds: 0.5 },
    // extra (VIS-3): title idle rig (replaces the plain RENDER.idleCameraDrop): the marching squad sits between the logo
    // and the PLAY button (× squadX for the x components, like the presets)
    title: { pos: [0, 5.0, 11], look: [0, 0, -8] },
    // extra (round-2 QA VIS-20): landscape / desktop title rig (aspect ≥ portraitBelow, blended with the preset tween). x
    // components are ABSOLUTE (the title squad marches at x = 0): the camera sits 4 m right of the squad and looks
    // straight down the road, so the squad stands left of the centred PLAY / SHOP / LEVELS column (844×390: sx ≈ 220 < 303)
    titleLandscape: { pos: [4, 5.0, 11], look: [4, 0, -8] },
  },
  roadSegments: 6, segmentLength: 30,
  segmentRecycleZ: 20,          // extra: a segment is recycled when its far edge passes z = +20 (GDD §2)
});

// ==== SQUAD ==================================================================================
// GDD §3.1 formation, §3.2 steering, §3.1 walk cycle; ARCHITECTURE §6.5 / §8.1.
export const SQUAD = deepFreeze({
  slotSpacing: 0.34,            // hex lattice spacing (m)
  rowPitch: 0.294,              // row pitch (m)
  rowOffset: 0.17,              // extra: alternate rows offset (m) — GDD §3.1
  halfWidthCap: 1.8,            // |x| ≤ 1.8 m (10–11 columns)
  ellipseZ: 1.6,                // sort key sqrt(x² + (z/1.6)²)
  slotCapacity: 300,            // slot table size (= the most soldiers standing)
  recordCapacity: 400,          // 1.7.2: soldiers alive in memory: the standing ones and 100 falling or dissolving (= instances per soldier model)
  slotLerpRate: 8,              // soldier → slot lerp 1 − exp(−8·dt)
  reflowDelay: 0.2,             // s after a death before the formation re-flows
  spawnAnim: { time: 0.3, overshoot: 1.15, stagger: 0.04, maxVisible: 40,   // scale 0 → 1.15 → 1
               riseFraction: 0.6 },   // extra: share of spawnAnim.time spent growing 0 → overshoot
  death: { topple: 0.55, sink: 0.3, free: 1.4 },   // s; ease-out-back topple about the foot pivot
  // 1.8.0: a boss's slam, stomp, charge or thrown car (`by`) and a Brute's swing throw their victims, ≤ `max` in the air at once, one every `gap` s,
  // up at up[0] … up[1] m/s (gravity m/s²). They come down between out[0] m from the squad's middle and out[1] m from the road's; who would hit the
  // squad (nearer than `beside` m to its edge) comes down front[0] … front[1] m before it. Without a boss there all come down beside it.
  // They fly with arms and legs spread, limbs at `limbs` × the walk, and turn `turn` … 2 `turn` half cartwheels that nearly stop at the top (`hang`
  // 0 … 1), where they are 1 + `grow` times as big; `tint` × as light; one bounce with `bounce` of the fall speed, restS s on the road, then they sink
  thrown: { by: ['slam', 'stomp', 'charge', 'car'], max: 12, gap: 0.05, gravity: 15, up: [6.5, 13.5], out: [1.2, 3.7], beside: 0.6, front: [4, 7],
            turn: 1, hang: 0.6, grow: 0.3, limbs: 2, tint: 1.5, bounce: 0.32, restS: 0.15,
            // one of ≥ `kills` victims of a boss's blow flies past the camera, at most one every `every` s: for `s` s (real ones, in slow motion too), until he is `near` m before it,
            // `side` m outside the picture and 1 + `zoom` times as big as in the squad (the way there is eased by that)
            past: { kills: 4, every: 3, s: 0.6, near: 1.6, side: 0.56, zoom: 7 } },
  dissolvePer100ms: 12,         // gate losses dissolve rim-inward, 12 soldiers per 100 ms …
  dissolveWithin: 0.5,          // 1.7.2: … or as many as it takes for the last one to start within this (s; GDD §12 J8): 300 → 150 took 1.2 s
  dissolveAnim: { time: 0.3 },  // extra: one soldier's shrink + sink for a gate-loss dissolve (= death.sink)
  tintJitter: 0.06,             // extra: ± per-soldier brightness jitter (fraction, ctx.rngFx)
  yawJitter: 0.06,              // extra: ± per-soldier facing jitter while marching (rad, ctx.rngFx)
  steer: {
    k: 8.0, kFraction: 0.62,    // k = 8.0 / (0.62 · viewportWidthPx) m per CSS px
    deadZonePx: 2,              // first 2 px of each gesture discarded
    smoothRate: 14,             // squadX lerp 1 − exp(−14·dt)
    maxSpeed: 12,               // m/s lateral cap
    // round 7 (r7, controls:0): held keys move the steering target at maxSpeed with no ramp (the 0.08 s keyboardAccel
    // ramp is gone); a press leads the squad by maxSpeed / smoothRate (engine KB_LEAD), release stops the target at the
    // squad, the last pressed key wins a roll-over and every press steers for at least one 1/60 s simulation step
    // (≥ maxSpeed / 60 = 0.2 m, however short the press and whatever the refresh rate or slow-mo; GDD §3.2)
    keyboardSpeed: 12,          // m/s
    gamepadSpeed: 9,            // m/s at full stick (r7: the gamepad keeps the old keyboard speed)
    gamepadDeadZone: 0.15,
    leanDeg: 6,                 // roll into lateral movement
    iosEdgePx: 12,              // ignore pointerdown with clientX < 12 on iOS (edge swipe)
    laneLockHalfWidth: 0.3,     // target clamped to lane centre ± 0.3 while committed
    // CORE-8: landscape (aspect ≥ WORLD.camera.portraitBelow) uses W_eff = min(W, landscapeWidthFactor · H) in k = 8 / (0.62 · W_eff):
    // the landscape camera shows the road at the squad ≈ H-proportional, not W-proportional (GDD §3.2)
    landscapeWidthFactor: 0.7,
    tapMaxPx: 10, tapMaxMs: 300,   // 1.4.0: engine's tap classifier (a press released this soon, this close → input.tap)
  },
  // Walk cycle uniforms for models.makeCharacterMaterial('soldier') — GDD §3.1 / ARCH D18.
  limb: { uFreq: 2.2, uLegAmp: 0.55, uArmAmp: 0.3, uArmRest: 1.2, uBobAmp: 0.03, uRecoil: 0.06 },
  invulnOnPass: 0.6,            // s of invulnerability after any gate pass
  countCap: 9999,
  label: { y: 2.6, yPerSqrt: 0.08, z: 0.8, px: 72, outlinePx: 3 },   // billboard at (x, 2.6 + 0.08·√V, 0.8); 72 px; 3 px outline (extra key)
  // 1.4.0 (horde DESIGN 4.1): squad.setFormation('wall') — cols columns over x ±3.4, rows behind a front row at world z frontZ
  // (barricade face −3.9); rows at z ≤ stepBackZ on the stepY firing step (muzzles 1.40 clear the 1.1 m planks); easeS to get there;
  // the count label at label (x, y, z): over the rear rows, clear of the wall and the screen's bottom edge
  formations: { wall: { cols: 21, spacing: 0.34, rowPitch: 0.34, frontZ: -2.3, stepY: 0.45, stepBackZ: -1.0, easeS: 1.5, label: [0, 0.4, 0] } },
  // 1.4.0 (horde CONTROLS): engine.setInputMode('aim') — lane target ±range, k m per (steer.kFraction · W_eff) px, aimX follow
  // rate and maxSpeed m/s, keys keySpeed m/s; a drag starts only below dragTop of the screen height (taps anywhere)
  aim: { range: 3.4, k: 6.8, follow: 18, maxSpeed: 14, keySpeed: 12, dragTop: 0.35 },
});

// ==== FIRE ===================================================================================
// GDD §3.3 fire model; ARCHITECTURE §6.11 / §8.1.
export const FIRE = deepFreeze({
  rateBase: 2.0,                         // f = 2.0·(1 + 0.10·rank) (UPGRADES.fireRate)
  dmgBase: 1.0,                          // d = 1 + 0.15·rank (UPGRADES.damage)
  shooters: 40,                          // visible shooters = min(C, 40)
  weightDiv: 40,                         // w = max(1, C/40) · targetRate/spawnRate
  spawnRateCap: 200,                     // bullets/s; excess folded into w
  bullet: { speed: 35, life: 1.2, spreadDeg: 2, radius: 0.12, y: 0.95, pool: 256 },
  accuracy: 0.8,                         // squad DPS = C·d·f·gearMult·0.8
  bossAimRange: 40,                      // every shooter aims at the boss within 40 m
  bossAimYieldM: 6,                      // extra (WPN-7): the re-aim yields for a step while a living zombie is ≤ 6 m ahead of the front row
                                         // and within squadHalfWidth + 1 m of the squad's x — bullets fly straight into it (GDD §3.3 "minions still soak")
  bossAimYieldCol: 0.9,                  // extra (lead, round 3): only shooters within ±0.9 m (x) of that threat yield; the rest keep firing at the boss
  muzzleOffset: [0.16, 0.95, -0.35],     // from the soldier's slot position
  muzzleFlash: { size: 0.35, ms: 33, frames: 2, pool: 64,     // extra: GDD J1 0.35 m quad, 2 frames = 33 ms (GDD authoritative; ARCH §6.11's 60 ms amended); pool 64
                 gain: 2.4,          // extra: HDR gain of the additive flash quad (× PALETTE.fx.muzzle linear; blooms like J1's 2–4 values)
                 sizeJitter: 0.18 }, // extra: ± fraction of size per flash (ctx.rngFx)
  tracerLength: 0.9,                     // extra: GDD J1 tracer 0.9 m
});

// ==== GATE_RULES =============================================================================
// GDD §4.1 geometry & colours, §4.2 per-hit rules, §4.3 comparison, §4.4 generation; ARCH §6.9 / §8.2.
export const GATE_RULES = deepFreeze({
  panel: {
    w: 3.6, wTriple: 2.4, h: 2.4,        // panel size (m); triple lanes use 2.4 × 2.4
    bottom: 1.0,                         // bottom edge height (m)
    depth: 0.4,                          // hit-test footprint depth (m)
    opacity: 0.38, opacityHC: 0.6,       // normal / High-contrast gates
    opacityZero: 0.30,                   // extra: x1 / 0 neutral panel tint opacity (GDD §4.1)
    hitFlash: 0.12,                      // s, emissive +1.0 decaying
    hitInset: 0.2,                       // extra: hit footprint width = lane width − 0.2 (ARCH §6.9)
  },
  frame: { postW: 0.12, postH: 3.2, barW: 3.8,     // extra: two 0.12 m posts 3.2 m tall, 3.8 m top bar (GDD §4.1)
           // extra: the "^" chevron wedges on the posts (models.js builds them, materials.js flips them to "v" on −/÷);
           // one source for both so the 180° wedge rotation always lands on the baked wedges
           chevron: { rows: [1.3, 1.95, 2.6], len: 0.46, angle: 0.6 },   // row heights (m), wedge length (m), wedge angle (rad)
           farEmissive: 0.35,            // extra: frame glow before the armed line (× emissiveBoost)
           armedEmissive: 1.0 },         // extra: "frame lights up" at WORLD.gateArmZ
  glyph: {
    h3: 1.7, h4: 1.35,                   // glyph height for ≤ 3 glyphs / 4 glyphs (m)
    icon: 0.95,                          // op glyph (+ −) height (m; round-2 QA GAT-7: 0.7 read as a small grey mark); also the MAX letters / pill size
    opMultDiv: 1.05,                     // extra: × and ÷ op glyph height (m) — the ÷ dots must survive at decision distance
    badgeLift: 0.5,                      // extra: MAX letters / gold pill centred this far above the panel top (m), clear of the frame bar
    pill: 1.5, pillLift: 0.9,            // 1.7 TOLL: the "MAX" pill's letters (m) and centre above the panel top
    pop: 0.28, popTime: 0.12,            // scale 1 + 0.28·decay over 120 ms per hit
    fit: 0.9,                            // extra: value text ≤ 90 % of the panel (triples shrink); TOLL MAX lanes 100 %
    // round-3 FTUE (moved from gates.js DATA-MISSING by the round-3 verifier): while a gate's text block overlaps the count
    // label's plate on screen, its op + digit glyphs fade out over labelYieldS (s, ctx.time.elapsed); both extents × labelYieldMargin
    labelYieldS: 0.1, labelYieldMargin: 1.1,
  },
  // extra: gate glow quads (additive halo behind each panel; substitutes for bloom on Low, GDD §16)
  glow: { gainBloom: 0.35, gainLow: 0.9, farFrac: 0.5, scale: 1.6, pulseHz: 0.9, pulseAmp: 0.15 },
  pool: 12,                              // extra: gate pool (ARCH §6.9 / §9.1)
  eventPool: 8,                          // extra: event slots 0–7 (ARCH §6.9)
  glyphPool: 60,                         // extra: gate glyph quads (ARCH §6.9 / GDD §16)
  intakeWindowS: 0.25,                   // extra: burst capacity of the intakePerSec token bucket (40 hits/s × 0.25 s = 10; a rail bolt fits)
  // extra: per-gate feel numbers used by gates.render (GDD J3–J6)
  // emissiveFlash: J3 panel/frame flash peak (gates caps the per-hit value at 0.45 and attenuates it under
  // sustained fire); flashRetrigger: s before a new hit may restart the panel/frame flash (> panel.hitFlash → a pulse)
  // hitFlashCap: max per-hit flash written to iPanel.z / iFrame.w / glow (QA GAT-1); flashAttenHits: flash × 1 / (1 + hits in
  // the last ≈ intakeWindowS / flashAttenHits) under sustained fire; flipFlashPeak: J5 white flip flash value (> 1 adds white
  // in the panel shader, decaying to 1 over minus.flipFlash — GDD §12 J5 '0.25 s white flash')
  fx: { emissiveFlash: 1.0, flashRetrigger: 0.15, hitFlashCap: 0.45, flashAttenHits: 4, flipFlashPeak: 1.5,
        maxBadge: { scaleFrom: 2, time: 0.2 }, stepPunchTime: 0.25, stepGlyphPop: 1.5,
        // round 7 (r7 teaching:0 E): gates.pulseEvent(eventId, s) — while a held lesson hint points at an event, its frames
        // (and glow quads) pulse: emissive + attnGain·(0.5 + 0.5·sin(attnRadPerS·t)) (t = ctx.time.elapsed)
        attnGain: 0.8, attnRadPerS: 12 },
  // round 7 (r7 teaching:4): "will it make it?" — each gate keeps an EMA of the weighted hits/s it takes (time constant rateTauS);
  // while armed / locked and above minRate it projects min(rate, intakePerSec)·(time to WORLD.gateStopZ) more hits: a red gate
  // that will flip, a + gate that will MAX, a × gate whose next step and a ÷ gate whose ×1 rung are reachable in time get
  // iPanel.w + 2 (the panel shader recolours the ring band and pulses its head)
  reach: { rateTauS: 0.4, minRate: 0.5 },
  intakePerSec: 40,                      // weighted hits/s accepted per gate (excess discarded)
  plus: { capMult: 4, capMin: 12, maxCoins: 5, coinPerHit: 1 },    // cap = max(12, 4·base); +1 c per hit past MAX, ≤ 5 c (QA LVL-23: was 10)
  minus: { flipFlash: 0.25, recolor: 0.4 },                        // s: white flash, red→grey→blue lerp
  // Step costs are sized from the armed window's achievable intake (levelgen.gateDefaults; QA LVL-1/LVL-2):
  // I = min(intakePerSec, E·hits.fireRef·hits.accuracy)·t_w, Icap = intakePerSec·(t_w + intakeWindowS) (the bucket a gate starts with included), t_w = hits.windowM / v.
  // x lanes (gates.js scales each step with the current M, so x2 → x5 costs K·(1 + 1.5 + 2)):
  //   K_M = clamp(stepFraction.intake·I, capBlock·Icap / S(cap−M), capReach·Icap / S(cap−M−1)), ≥ stepMin·M,
  //   S(n) = Σ_{j<n} (M+j)/M — x(M+1) reachable by an on-curve squad, x(cap−1) needs ≈ capReach of a full window at
  //   the 40/s cap, x(cap) is never reachable in one window (> capBlock·Icap).
  mult: { base: 2, base3FromLevel: 11, stepMin: 12, stepFraction: { intake: 0.9, capReach: 1.02, capBlock: 1.1 }, cap: 5, punch: 1.35,
          // (new) QA LVL-27 (GDD §4.2 / §4.4): the first step never costs more than openReach of what the whole squad lands in the
          // armed window (0.9·min(40, E·f)·t_w) — a generated x step is always reachable (it was 167 vs 78 hits on L6)
          openReach: 0.9 },
  // ÷ lanes: K_÷ = max(stepMin, stepFraction.perD[D]·I, flipBlock·Icap / (rungs to x1 + flipStepMult)): an on-curve
  // squad pumps ÷D up to x1 (no loss); the x1 → x2 flip needs more than one full window at the 40/s cap.
  div: { stepMin: 8, stepFraction: { perD: { 2: 0.45, 3: 0.3 }, flipBlock: 1.1 }, ladder: [3, 2, 1], flipTo: 2, flipStepMult: 2 },
  // H(z) = min(shootersCap, E·f·fraction)·(windowM / v) is the GDD §4.2 "expected hits" the cautious (0.3·H) and greedy
  // (levelgen design, 0.75·H) lines land; fireRef / accuracy feed the full-intake model I above (an aligned squad lands ~100 %).
  hits: { fraction: 0.5, shootersCap: 40, windowM: 34.5, fireRef: 2.0, accuracy: 1.0 },
  coins: { pass: 3, max: 5 },                                      // pass = ECONOMY.gatePass
  colors: {
    plus:  { tint: 0x2E9BFF, frame: 0x1A6FD6 },
    mult:  { tint: 0x3BE57A, frame: 0x1FA85A },
    minus: { tint: 0xFF3B4E, frame: 0xB81E2E },
    div:   { tint: 0xE0346E, frame: 0xA1204B },
    zero:  { tint: 0xB8B8B8, frame: 0x8A8A8A },
    item:  { tint: 0xC77DFF, frame: 0x8E3FD6 },
    sprint: { tint: 0x1FD6C4, frame: 0x129E90 },   // 1.5.0 chase: the » SPRINT gate (teal, arrow top) and the PLANK gate (wood amber, flat top)
    wall:  { tint: 0xD9973A, frame: 0xA0661F },
    max: 0xFFD166,
    toll: 0x334155,                      // 1.7 TOLL pill
  },
  generation: {
    layoutWeights: { early: { pair: 85, single: 15, triple: 0 }, mid: { pair: 72, single: 8, triple: 20 }, tripleFromLevel: 8 },  // L4–7: triple weight folded into pair
    patterns: [
      { id: 'plusPlus',  w: [30, 20, 15], a: [0.25, 0.6], bOfA: [0.5, 0.8] },              // +A | +B: A = round(E·U(a)), B = round(A·U(bOfA)); smaller value on the lane with fewer zombies ahead
      { id: 'plusMult',  w: [30, 25, 25], aOfE: [0.7, 1.3] },                              // +A | xM: A = round(E·(M−1)·U(aOfE))
      { id: 'minusDiv',  w: [15, 20, 20], aOfE: [0.7, 1.3], aMaxH: 1.3, divThreeFrom: 11 },  // −A | ÷D: A = round(E·(1 − 1/D)·U(aOfE)), A ≤ 1.3·H; D = 3 from L11
      { id: 'multMinus', w: [15, 15, 15], a: [0.3, 0.5] },                                 // xM | −A: A = round(E·U(a))
      { id: 'plusMinus', w: [10, 10, 10], bMaxH: 0.8, bOfE: 0.3, aPlus: 4 },               // +A | −B: B = round(min(0.8·H, 0.3·E)), A = floor(B/2) + 4
      { id: 'itemPlus',  w: [0, 10, 15], aOfE: 0.35, aScale: [0.5, 1.3] },                 // item | +A: A = round(0.35·E·U(aScale)) (aScale: the generator's tuned draw, round 5 from levelgen)
    ],
    single: { plusOnlyThrough: 2, aOfE: 0.2, w: { plus: 50, mult: 30, minus: 20 }, minusMaxH: 0.9 },
    triple: { bOfE: 0.4 },                                   // [+A, xM, −B], B = round(0.4·E), exactly one red lane
    mult3: { fromLevel: 11, chance: 0.25 },                  // x3 base 25 % from L11
    // QA LVL-5 (GDD §10 "New" column): the level that introduces a gate feature shows it on one gate (exempt from the
    // gain re-roll / variant sweep); the validator fails an intro level without it. r8 teaching (D9): L8 triple, L11 x3 + ÷3
    newFeature: { mult3: 11, triple: 8, div3: 11 },
    rules: { noDivBeforeM: 150, noDivLevels: 3, twoRedsFrom: 4, lesserEvilFrom: 3, breakevenBand: 0.3 },
    bands: [[1, 3], [4, 9], [10, 99]],                       // level bands indexing pattern.w
    rounding: [[30, 1], [100, 5], [Infinity, 10]],           // extra: round to 1 below 30, 5 below 100, 10 above (= util.roundDesign)
    minValue: 3, maxValue: 999,
    noRedBelowE: 8,                                          // no red gate while E(z) < 8
    evFraction: 0.9,                                         // Σ gate EV ≥ 0.9·E_boss
    hitsAssumed: 0.6,                                        // EV assumes 0.6·H hits on the best lane
    cautiousHits: 0.3,                                       // extra: weighted hits (fraction of H) the CAUTIOUS line lands on its lane (levelgen)
    // extra: guard squads in front of the richer lane (levelgen): size = min(round(P·popFraction), max, floor(costShare·Δ/leak)),
    // none below `min`; plusPlus always guards its richer lane, plusMult guards xM with plusMultChance from band plusMultFromBand
    guards: { popFraction: 1 / 3, min: 2, max: 6, costShare: 0.5, plusMultChance: 0.4, plusMultFromBand: 1 },
    // (new) QA LVL-35 / round-1 LVL-1 (GDD §4.4): the full-intake greedy line (every lane shot at min(40, C·f)·t_w, best
    // lane) must reach the boss with at most maxRatio·E_boss soldiers (L2–L30) for a fresh profile (shop rank 0) and a
    // rank-3 profile (squad / fire rate / damage rank 3); levelgen.validateLevel fails it above
    greedyProfiles: [{ id: 'base', rank: 0, maxRatio: 1.6 }, { id: 'rank3', rank: 3, maxRatio: 2.2 }],
    // (new) QA LVL-30 (GDD §4.4 / §1): the opening gate's pattern bag (weights) — +A | xM 50 %, +A | +B 30 %, item | +A 20 %
    // (the item lane carries one of the level's non-guaranteed specials) — sized from LEVELS.curve.s0Assumed(L) instead
    // of E_start, and never identical to the previous level's opener (levelgen re-draws up to `redraws` times)
    opener: { w: { plusMult: 50, plusPlus: 30, itemPlus: 20 }, redraws: 12 },
    // (new) round-3 QA LVL-22 (GDD §1 / §4.4): steering must matter — a squad that never steers (the lane nearest the road
    // centre, full intake, fresh profile) reaches the boss with at most noSteerMax·E_boss (the generator prefers such attempts;
    // the validator warns above it)
    noSteerMax: 0.85,
    // r8 difficulty: a non-pick lane's full-intake outcome ≤ gap(L) × the pick's (levelgen.applyGap); all-red pairs keep their values
    // before lesserFrom and on lesserSkip (L5: the decent bot lost 3 of 8 with the lesser gap)
    gap: { fromLevel: 3, minE: 12, lesserFrom: 3, lesserSkip: [5], max: [[3, 0.6], [9, 0.62], [20, 0.64], [60, 0.64]] },
    // r8 (D27, OG): the opener's gap again at max(E, the start squad) of these shops ('max' = rank 10); [] = off
    openerGapShops: ['expected', 'max'],
    // r8 difficulty: the fixed-position lines (never steers / held left / held right, full intake) at the expected shop and rank 10
    // (from maxFrom) against levelgen.bossOutcome (boss DPS × bossEff, generous): a line above min(cap, rWin − margin)·E_boss costs
    // noSteerPenalty + penaltyPerExcess × the excess, winPenalty more when it clears the boss in the model (the long budget)
    fixedLines: { fromLevel: 3, penaltyPerExcess: 10,
      shops: ['expected', 'max'], maxFrom: 6, margin: 0.05, cap: 0.65, bossEff: 1.4, bossWalkS: 1.5, winPenalty: 5, softStopAt: 8,
      maxWeight: 0.5, repairFrom: 6, repairPasses: 2 },   // rank 10 weighs half; a fixed WIN gets the side repair (repairSides) from L6
    // (round 5, from levelgen's former DATA-MISSING literals) the DESIGN line lands designHits·H on the lane it picks by face value
    // (QA LVL-1: later gates are sized and wave HP solved on it; GDD §4.4's 0.6·H left the full-intake line above 1.6·E_boss on L20+)
    designHits: 0.75,
    // the generator steers its shadow lines while it sizes the design line: the full-intake line toward ≤ maxTarget·E_boss and the
    // weak (0.3·H) line toward ≥ cautiousTarget·E_boss; weights of each excess in the per-gate selection error (ln units)
    lineGuards: { maxTarget: 1.3, maxWeight: 5, cautiousTarget: 0.3, cautiousWeight: 0.3 },
    faceItem: { mult: 1.15, add: 2 },     // the design / weak lines value a special lane at E·mult + add (≈ 15 % of the squad; the smoke bot agrees)
    // 1.7 BOSS TOLL (levelgen tollSize)
    toll: { from: 16, extend: [70, 60], tau: [1.04, 1.13], d: [[16, 0.08], [20, 0.1], [30, 0.12]], faceMargin: 0.03, delta: 0.1, cycle: [0, 1, 2, 1, 0], designFloor: 0.855, evFraction: 0.85, mSlack: 6, maxValue: 9999, weakCap: [[16, 0.5], [60, 0.5], [120, 0.65], [250, 0.7]] },
    // 1.7 READER model (A refit)
    trade: { bite: 1.7, effR: 0.8, loss: { def: 0.0012, spitterQueen: 0.00397, juggernaut: 0.00868, colossus: 0.000865, colossusPrime: 0.000865, hulkTwins: 0.00392 } },
    secondSlotMaxErr: 0.15,               // QA LVL-30: the second gate keeps its best bag roll unless its selection error (ln units) exceeds this
    noSteerPenalty: 2,                    // round-3 QA LVL-22: attempt-score cost (ln units) of a no-steer line above noSteerMax
  },
});

// ==== ZOMBIES ================================================================================
// GDD §6.1 roster, §6.2 pools, §6.3 leak model; ARCHITECTURE §6.7 / §8.3.
// HP = baseHp × hz (hz solved per wave by levelgen.solveWaveHp); `speed` is OWN speed added to the
// road speed; `coins` mirrors ECONOMY.kill; `slotBase` = first pool slot of the type for stable ids
// (id = (generation << 12) | slot, ARCH D6). `limb` = uniforms for models.makeCharacterMaterial(type):
// uFreq (Hz), uLegAmp / uArmAmp (rad), uArmRest (rad; 0 = arms hanging, ~1.2 = raised to the chest),
// uBobAmp (m), uRecoil (m, soldiers only, so 0 here), uJaw (rad, the jaw wide open). Values derived from
// the §6.1 gaits: a walker shuffles, a runner sprints with its arms swept back, a crawler drags itself on
// its arms (both modelled that way: rest 0), a brute lumbers heavily, a spitter waddles with its arms
// clutched to its chest.
export const ZOMBIES = deepFreeze({
  walker:  { baseHp: 3,  speed: 1.0, bite: 1, coins: 1,  height: 1.6, radius: 0.45, hpBar: 'afterHit', unlock: 1, pool: 120, slotBase: 0,
             drift: { amp: 0.4, freq: 1.1 },                                   // x += 0.4·sin(1.1t + φ)
             limb: { uFreq: 1.1, uLegAmp: 0.45, uArmAmp: 0.25, uArmRest: 1.1, uBobAmp: 0.04, uRecoil: 0, uJaw: 0.5 }, shadow: true },
  runner:  { baseHp: 2,  speed: 4.5, bite: 1, coins: 2,  height: 1.5, radius: 0.40, hpBar: 'afterHit', unlock: 2, pool: 60,  slotBase: 120,
             zigzag: { amp: 1.5, period: 1.2, retarget: 0.5,                   // zig-zag ±1.5 m / 1.2 s; re-targets squad x every 0.5 s
                       lateralRate: 4.0 },                                    // extra: 1/s lerpExp of the zig-zag centre toward the re-targeted x
             screechLean: 0.22, leanRate: 6.0,                                 // extra: rad forward lean after the screech, 1/s lerpExp into it
             screechZ: -20,                                                   // screech + lean telegraph at 20 m
             limb: { uFreq: 3.2, uLegAmp: 0.85, uArmAmp: 0.3, uArmRest: 0, uBobAmp: 0.06, uRecoil: 0, uJaw: 0.5 }, shadow: true },
  crawler: { baseHp: 2,  speed: 2.0, bite: 1, coins: 1,  height: 0.7, radius: 0.35, hpBar: 'never',    unlock: 3, pool: 40,  slotBase: 180,
             lunge: { dist: 3, speed: 6,                                       // lunges the last 3 m at 6 m/s
                      lateral: 2.0, animSpeed: 1.6 },                         // extra: m/s homing toward squad x while lunging; limb-swing multiplier
             dustEvery: 0.12,                                                  // extra: s between dust-trail puffs (fx.emit('dust'))
             hittableZ: -8,                                                   // below bullet height (0.95) until z > -8 or lunging
             pack: [6, 10],                                                   // packs of 6-10
             limb: { uFreq: 2.6, uLegAmp: 0.3, uArmAmp: 0.45, uArmRest: 0, uBobAmp: 0.05, uRecoil: 0, uJaw: 0.6 }, shadow: false },
  brute:   { baseHp: 30, speed: 0.8, bite: 3, coins: 15, height: 2.8, radius: 0.90, hpBar: 'always',   unlock: 6, pool: 16,  slotBase: 220,
             charge: { dist: 8, speed: 3.5,                                    // charge 3.5 m/s inside 8 m
                       lateral: 1.5, animSpeed: 1.5 },                        // extra: m/s homing toward squad x while charging; limb-swing multiplier
             // the telegraph shows from 12 m (ringZ) and fills 0.8 s, then a swing every 1.0 s. r7 INT: ringR retired — the mark is the
             // amber swipe sized to the real reach (JUICE.telegraph, WP-C), no longer the boss-red 3 m ring
             swing: { cooldown: 1.0, telegraph: 0.8, ringZ: -12,
                      // round 7 (r7): a swing kills clamp(round(killsFrac · C), 1, bite) — 3 from C ≈ 42 up, 2 at 25–41, 1 below 25
                      // (zombies._bruteKills; a flat 3 erased 6–10 % of a 30–50 squad per second). `bite` stays 3 for the leak model
                      killsFrac: 0.06 },
             staggerEvery: 0.25, stagger: { freeze: 0.3, pitch: 0.18 },        // stagger (0.3 s freeze + flash) every 25 % HP; extra: rad backward recoil at the peak
             contactHoming: 3.5,       // extra: m/s x-homing toward squad x while in contact with the formation (stands in front of the centre shooters)
             maxContactZ: -0.3,        // extra (QA ENE-12): a brute holds / swings only at the formation front (z ≤ this, front row z = 0)
             contactHomingZ: 4.0,      // extra (QA ENE-12): m/s a flank-contact brute walks toward the front (squad frame) before it may swing
             maxSwings: 6,             // extra (QA ENE-12): backstop — after this many swings a brute staggers back backoffM and re-telegraphs instead of swinging
             backoffM: 2.0,            // extra (QA ENE-12; key added round-2 cross-group): m the swing backstop staggers a brute back
             limb: { uFreq: 0.8, uLegAmp: 0.35, uArmAmp: 0.35, uArmRest: 0.6, uBobAmp: 0.08, uRecoil: 0, uJaw: 0.4 }, shadow: true },
  spitter: { baseHp: 6,  speed: 0.6, bite: 0, coins: 6,  height: 1.7, radius: 0.50, hpBar: 'always',   unlock: 5, pool: 24,  slotBase: 236,
             hold: { z: -18, max: 6 },                                         // holds at 18 m for <= 6 s then advances
             spit: { every: 2.5, speed: 12, splash: 1.2, kills: 1, kills2FromLevel: 10, preview: 0.6,     // glob 12 m/s arc; splash r 1.2 (also the formation-centre miss distance); arc preview 0.6 s
                     kills2: 2,                // extra: kills per splash from kills2FromLevel (GDD §6.1 "2 from L10")
                     arcHeight: 3.0,           // extra: apex of the lobbed glob above the chord (m)
                     mouthY: 0.8,              // extra: launch height as a fraction of spitter.height
                     firstDelay: [0.6, 1.4],   // extra: [min, max] s before the first spit once in range (ctx.rng)
                     leadSmoothing: 10 },      // extra: 1/s lerpExp of the squad lateral-velocity estimate used to lead the spit
             limb: { uFreq: 0.9, uLegAmp: 0.35, uArmAmp: 0.15, uArmRest: 1.3, uBobAmp: 0.03, uRecoil: 0, uJaw: 0.2 }, shadow: true },
  common: {
    chomp: [0.8, 2.2, -16, -6],                                   // extra: jaw bites per second far off and near the squad, the z (m) between which one fades into the other (limb.uJaw: how wide, rad)
    fill: [0.3, 0.25],                                            // extra: light from the camera on every zombie (share of the sun's, of the sky's colour): the sun stands behind them
    types: ['walker', 'runner', 'crawler', 'brute', 'spitter'],   // extra: canonical type order (= WAVE_WEIGHTS.w order)
    death: { topple: 0.55, sink: 0.3, free: 1.4 },                // s
    hitFlash: 0.06,                                               // s flash per hit
    hitFlashGlow: 1.2,                                            // extra (1.8.0): how bright: this × his own colours (he lights up, he never turns white)
    hitFlashRetrigger: 0.2,                                       // extra: s min between two flashes of one zombie / boss (under sustained fire he blinks)
    maxLive: 260,                                                 // sum of the pools
    firstWavePattern: 'line',
    binSize: 2, binRange: [-80, 20],                              // z-bins (m)
    globPool: 32, globRadius: 0.25,                               // extra: spit glob instances and their radius (m)
    hpBarPool: 260,                                               // extra: HP-bar InstancedMesh capacity
    hpBar: { w: 0.9, h: 0.1, above: 0.25, lowPulse: 0.25 },       // extra: HP bar size (m), height above the head; the fill pulses below lowPulse HP
    coinYFraction: 0.6,                                           // extra: coin:pickup y = height · 0.6 (the coin pops from the torso)
    hitYFraction: 0.5,                                            // extra: AOE / query impact height = height · 0.5
    yawRate: 8.0,                                                 // extra: 1/s lerpExp of the facing toward the velocity direction
    // extra (1.8.0): the look of a ball of acid (models.js): brightness, its dark edge (share of its radius), longer along its flight: per m/s, at most
    glob: { glow: 1.2, edge: 0.15, stretch: 0.012, longest: 0.3 },
    tintJitter: 0.08,                                             // extra: per-instance rngFx colour jitter (fraction)
  },
});

// GDD §6.3 leak model: win = usable·reach/(v + s̄); DPS = E·fireRate·damage·accuracy; TTK = win/(1 − leak);
// hz = DPS·TTK / Σ baseHp; HP_i = max(minHp, round(baseHp_i·hz)).
// Per-type windows and coverage (QA LVL-4, levelgen.solveWaveHp / expectedLeak): each type's kill window is the reach
// model usable·reach/(v + s_t), limited to usable·exposure/v when a gate panel shields the wave until it passes the squad
// (exposure = road metres from that pass to contact) and, for crawlers, to their hittable stretch (ZOMBIES.crawler.hittableZ
// then the lunge). `coverage`: the fraction of a wave's non-homing zombies whose x lies inside the shooter columns
// (formation half-width of E — slotArea m² per soldier in an ellipse of `aspect`, capped at halfWidthCap — plus the zombie
// radius and `slack` for the bullet radius / ±2° spread) around the lane the design line holds scales the squad DPS
// (never below `min`); `homing` types re-target the squad and always count.
export const LEAK_MODEL = deepFreeze({
  usable: 0.8, reach: 40, fireRate: 2.0, damage: 1.0, accuracy: 0.8, minHp: 1,
  // round 7 (r7, GDD §6.3 "Low side"): campaign waves, guards, run-ups and boss minions are solved for the design line; a squad
  // below it (C < E) meets them × max(floor, C / E)^exp (level._lowSideMult; E = the design count at spawn, boss minions E_boss):
  // ×0.57 at 0.5·E, ×0.79 at 0.75·E, ×0.43 from 0.35·E down. 1 at / above the curve, in endless, on the authored L1 and for the
  // generator / validator (they keep C = E). Before it a 0.3–0.6·E squad lost 18–37 % per wave and spiralled (r7 balance:2)
  lowSide: { exp: 0.5, floor: 0.6 },   // r8: ×0.71 at 0.5·E (was exp 0.8 floor 0.35: ×0.57) — an under-curve squad gets less help
  coverage: { slotArea: 0.1, aspect: 1.6, halfWidthCap: 1.8, slack: 0.5, min: 0.75, homing: ['runner', 'crawler', 'spitter'] },
  // per-type window calibration (QA LVL-4, re-fitted in QA LVL-15 against the wave lab, docs/build/qa2/fix-level/lab: the HP
  // multiple of the old solve at which a type leaks its band was walker ≈ 4.5, runner ≈ 1.7, crawler ≈ 2.1 (of the old
  // 0.6-scaled solve), brute ≈ 1; spitters lose soldiers to spit, not bites) — the effective factor is calib × windowScale
  windowScale: { walker: 1.5, runner: 0.6, crawler: 0.33, brute: 0.35, spitter: 1.0 },
  // (new) QA LVL-15 (GDD §6.3): play-measured calibration — the squad's real kill capacity is `calib` × the model's
  // DPS·window (levelgen.waveDps), so solved HP and predicted leak both carry it
  calib: 2.0,
  // (new) QA LVL-15: the solve uses TTK = win / (1 − leak)^leakExp (and the predicted leak inverts it): play leak rises far
  // more slowly with HP than the linear form, so the L4–9 / L10–19 / L20+ bands need disproportionately more HP than L1–3
  leakExp: 3,
  // (new) QA LVL-15: calib × this piecewise-linear factor of the wave's leak target [[leak, mult], …] — measured play leak
  // (docs/build/qa2/fix-level/runs) sat at the band on L1–3 but far under it from L4 on, where specials / troops add fire
  calibByLeak: [[0.125, 1.0], [0.185, 1.25], [0.25, 1.8], [0.30, 2.2]],
  // (new) QA LVL-15: a run-up horde (4 bursts 2 s apart) is solved as the share of it inside one walker kill window, never
  // below this share (each burst meets the squad's whole fire; the full 0.35 share made run-ups leak 45–70 %)
  runupShareMin: 0.6,
  // (new) QA LVL-14 / LVL-15: boss minions (bursts, phase spawns) take this fraction of the calibrated solve at E_boss — at
  // full calibration they soaked the squad's fire for the whole fight (a 0.5·E_boss squad was chewed by the safety valve)
  minionScale: 0.15,
  // (new) QA LVL-15: live solves (level.js) multiply wave / guard / run-up / minion HP by p^profileExp, p = (profile.fireRate
  // / FIRE.rateBase)·profile.damage — shop upgrades still shorten waves, never down to zero bites (generator / validator: p = 1)
  profileExp: 0.5,
  profileExpByLevel: [[30, 0.5], [60, 0.53], [260, 0.56]],   // r8: past L30 the waves answer more of the shop
  // r8 (D26): campaign live HP × util.shopComp(p, pExp(L), profileExp(L), surplusExp) — above the expected shop the surplus is
  // answered with this exponent (0 = off, F12); the generator's rank-10 fixed lines use it too
  surplusExp: 1.0,
  // (new) round-3 QA LVL-15 (GDD §6.3): the campaign squad's kill capacity per level relative to the band calibration
  // [[L, mult], …] (piecewise-linear, levelgen.levelCalib) — fitted so an on-curve squad with the ranks a player who spends
  // every coin owns leaks inside its band (docs/build/r3-balance.md); generated campaign waves and guards only
  // round 5: L13–L30 fitted the same way (docs/build/r5-level-balance.md; on-curve lab, ranks of a greedy-shop smart campaign)
  calibByLevel: [[2, 0.33], [3, 0.5], [4, 0.7], [5, 1.1], [6, 0.95], [7, 1.1], [8, 1.45], [9, 1.8], [10, 0.8], [11, 0.9], [12, 1.0],
    [13, 1.2], [14, 1.16], [15, 1.25], [16, 1.25], [17, 1.28], [18, 1.44], [19, 1.57], [20, 1.29], [21, 1.28], [22, 1.32], [23, 1.43],
    [24, 1.31], [25, 1.32], [26, 1.27], [27, 1.42], [28, 1.47], [29, 1.43], [30, 1.53], [60, 1.75], [260, 1.85]],   // r8: rising past L30 (a steeper rise walled the bots off past L100)
  // (new) round-3 QA LVL-15: the waves and guards in the first earlyRamp of a campaign level meet the bare squad (no special or
  // troop yet): their calibration ramps from the base calib to the full band × level factor over that stretch
  earlyRamp: 0.4,
});

// GDD §6.2 type weights (percent of a wave), interpolated between rows; order = ZOMBIES.common.types.
export const WAVE_WEIGHTS = deepFreeze([
  { L: 1,  w: [100, 0, 0, 0, 0] },
  { L: 2,  w: [80, 20, 0, 0, 0] },
  { L: 3,  w: [65, 20, 15, 0, 0] },
  { L: 5,  w: [50, 22, 13, 8, 7] },
  { L: 8,  w: [42, 25, 12, 11, 10] },
  { L: 12, w: [36, 26, 12, 14, 12] },
  { L: 20, w: [30, 28, 12, 16, 14] },
  { L: 30, w: [26, 28, 12, 18, 16] },   // r8: the mix keeps getting heavier past L20
  { L: 45, w: [22, 28, 12, 19, 19] },
  { L: 60, w: [19, 28, 12, 20, 21] },
]);

// GDD §6.2 patterns. line: even across x in ±3.5, same z; column: single file at a lane x, 2 m apart;
// horde: uniform in a 7 × 8 m box; flank: clusters at x = ±3.2; pincer: runners from both edges,
// walkers centre (L4+); wall: brute line + crawler carpet 6 m behind (L8+).
// Extra keys: `weight` = generator pick weight per pattern (levelgen; key order is the pick order — keep it);
// line.guardHalfWidth = half-width of a guard line centred on its lane; pincer.centreHalfWidth = the centre
// group's x half-range; flank.jitter = x jitter inside a flank cluster (zombies.spawnWave).
export const WAVE_PATTERNS = deepFreeze({
  line: { xRange: 3.5, spread: 0, weight: 20, guardHalfWidth: 1.5 },
  column: { gap: 2, weight: 15 },
  horde: { box: [7, 8], weight: 30 },
  flank: { x: 3.2, spread: 4, weight: 15, jitter: 0.35 },
  pincer: { minLevel: 4, spread: 6, weight: 10, centreHalfWidth: 1.5 },
  wall: { minLevel: 8, carpetGap: 6, weight: 10 },
});

// GDD §6.2 composition rules.
export const WAVE_RULES = deepFreeze({
  brutePairFrom: 9,             // brute pairs side by side from L9
  runnerPackFrom: 11, runnerPack: 8,
  crawlerSwarmFrom: 16, crawlerSwarm: 12,
  newestTypeInLastWave: true,   // the last wave before the run-up contains the level's newest type
  burstEvery: 3,                // extra: runner packs (L11+) land on wave index % 3 == 1, crawler swarms (L16+) on % 3 == 2 (levelgen)
  // QA LVL-4b: a mixed wave spawns its faster types later (event `lag` = { type: road metres after `at` }) so every type
  // reaches the squad at the planned contact; lags shorter than minLagM are dropped
  stagger: { minLagM: 3 },
  // QA LVL-8: the level that unlocks crawlers shows one full pack (ZOMBIES.crawler.pack[0]) in its first mixed wave
  unlockPack: true,
  // (new) round-3 QA LVL-15 (GDD §6.2): a wave never outnumbers its squad — with the expected squad E at contact, generated
  // waves carry at most max(min, perE·E) zombies (types in proportion) and brutes / spitters only from E ≥ heavyMinE
  // (each brute = bruteAsWalkers walkers, each spitter one walker) and at most max(runnerMin, runnerPerE·E) homing runners:
  // no early wave costs an on-curve squad more than ~35 %; below heavyMinE the one new brute / spitter a level's intro mix
  // keeps fills keepWeight places of the cap (its swings / spit cost a small squad several soldiers)
  small: { perE: 0.3, min: 4, heavyMinE: 25, bruteAsWalkers: 2, runnerPerE: 0.25, runnerMin: 2, keepWeight: 4 },
  // (round 5, from levelgen) a solo introduction's HP ≤ this fraction of what the squad's whole fire clears in its window (QA LVL-4)
  introHpFrac: 0.8,
});

// GDD §6.3 leak bands (expected fraction of a wave that bites), by level range.
export const LEAK_BANDS = deepFreeze([
  { L: [1, 3],    band: [0.10, 0.15] },
  { L: [4, 9],    band: [0.15, 0.22] },
  { L: [10, 19],  band: [0.22, 0.28] },
  { L: [20, 30],   band: [0.28, 0.32] },
  { L: [31, 45],   band: [0.28, 0.32] },   // r8: past L30 the leak band keeps rising
  { L: [46, 60],   band: [0.28, 0.32] },   // r8: D36 knob (skilled 69/96 at 0.29-0.33)
  { L: [61, 120],  band: [0.29, 0.33] },   // r8v2: +0.01 per 60 levels past L60 (+0.01 per 20 killed the decent and
  { L: [121, 180], band: [0.30, 0.34] },   // skilled bots from L65)
  { L: [181, 9999], band: [0.31, 0.35] },
]);

// ==== BOSSES =================================================================================
// GDD §7 (beats, archetypes), §10 (rotation, HP); ARCHITECTURE §6.8 / §8.3 / D8 / D9.
// bossHp = round50(hpPerE · eBoss · max(milestone ? milestoneMult : 1, archetype.hpMult ?? 1)) — never stacked.
// Phase = { until (HP fraction the phase lasts down to), attack, interval (s), kills | killsPct + min,
//           killsPerLevel, radius, width, band, telegraph, preview, splashes, duration, onEnter:[Action] }
// kills per attack = (killsPct ? max(min, round(killsPct·C)) : kills) + floor(L · (killsPerLevel ?? 0)).
// Action = { spawn:{type:n} } | { attack, ...params } | { shield: fractionOfMaxHp } | { platesOff:true, damageMult }.
// `base` archetypes are resolved recursively by level/boss (twins, hpSplit, shieldHits, hpMult merged).
// Extra keys: charge speed/duration, stomp telegraph, rigHeight, phaseThresholds, hpChunk, plates, hpRound, intro.roadLerp,
// death.resultsAfterMs. What the bosses look like: BOSS_LOOK.
export const BOSSES = deepFreeze({
  hpPerE: 24,
  // (new) QA LVL-14 (GDD §7, §0 Boss): the table HP is scaled at spawn by the arriving squad and the shop, never below the
  // table: countScale = clamp((C / E_boss)^exp, 1, maxMult); shopScale = clamp(m^exp, 1, maxMult) with
  // m = (fireRate / FIRE.rateBase)·damage·bossDamage (1.0 at base ranks). TTK falls strictly with m, and with C from E_boss up; below
  // E_boss the faded shop exponent (level.js) leaves it flat or slightly rising with C at high ranks (docs/build/r5-balance-audit.md §4).
  // Round 5 (docs/build/r5-level-balance.md): shopScale exp 0.75 → 0.9 and maxMult 4 → 10 — the ×4 cap bound from ≈ L18 (m reaches
  // 12.5 at rank 10), so L21–L30 bosses died in 5–10 s at E_boss with realistic ranks; at C = E_boss TTK ∝ m^(exp − 1)
  // Round 7 (r7, GDD §7): minMult < 1 lets the count scale go below the table in the campaign, clamp((C / E_boss)^exp, minMult,
  // maxMult): ×0.74 at 0.6·E_boss, ×0.6 from 0.43·E_boss down — the table is no longer a floor there, so a squad under the curve
  // stops fighting 25–43 s of slams and stomps (level._fireBoss / _bossHpScale). An endless mini-boss keeps 'never below the table'
  squadScale: { exp: 0.6, maxMult: 2.0, minMult: 1.0 },   // r8: the table is the floor again
  shopScale: { exp: 0.9, maxMult: 10.0, fade: false },   // r8: no C/E fade of the shop exponent in the campaign (endless keeps it)
  // Round 7 (r7, GDD §7 "fight floor"): a campaign boss met by a squad at or above fromRatio·E_boss lives at least
  // tMin = (milestone ? milestoneMin : min) · m^−shopExp seconds against the squad's DPS C·fireRate·damage·bossDamage·acc (GDD §3.3):
  // HP = max(HP, round50(DPS · tMin)), m = the shop multiplier of shopScale (a better shop still wins faster, at the r5 rate).
  // At C = E_boss a regular boss already lasts ≈ 12.5·m^−0.1 s, so it binds for big squads (C > ≈ 1.3·E) and on milestones
  // (≈ +15–20 % HP at C = E: the 393-soldier L15 Colossus died in 12 s). Not for mini-bosses or endless (level._bossTtkBand).
  // r7 fix: the floor fades in over fadeWidth·E_boss from fromRatio (weight 0 → 1 between 0.9·E and 1.0·E), so the HP has no
  // step where the band switches on (L15: 365 soldiers met 28,550 HP and 369 met 32,300, +13 % for +1 % soldiers)
  // r7 fix round 3 (balance / walker verifiers, GDD §7 "≈ 8–25 s"): under the band, at any C, the WEAK floor — HP ≥
  // round50(DPS · weakMin · m^−shopExp) — keeps an under-curve squad with a late shop from erasing the boss in 4–8 s (minMult
  // and the faded shop exponent left the model fight 4.7–6.3 s at 0.5·E_boss on L21–L30; now 8.7–9.8 s, binding from L13);
  // the band fades in from it. 11 (balance harness: 10.5 left a 7.9 s worst-lane fight, 12 took L17 Twins to 19 s)
  ttkBand: { acc: 0.8, min: 12, milestoneMin: 16, shopExp: 0.1, fromRatio: 0.9, fadeWidth: 0.1, weakMin: 11,
    // r8v2 (B1): a squad under the curve meets ≥ t·mult·(E/C)^k s of fight: HP ≥ round50(DPS(E)·t·mult·(E/C)^(k−1)), DPS(E) =
    // E·f·d·bd·acc, mult = the table's finale / Prime multiple, C/E ≥ minRatio; t 0 = off
    // r8: tAt { L: t } overrides t (D17); effStatic multiplies the floor at the spawn of a run without its counted gate decisions
    // (LEVELS.curve.assist) and for bossOutcome's fixed lines (D18 / A2) — 1.0: the P1 audit fixed the sniper's cap instead
    under: { fromLevel: 3, t: 11.5, tAt: { 3: 9.5, 5: 10.5 }, k: 3, minRatio: 0.3, tFrom: 60, tPer: 0.005, tCap: 12.5, effStatic: 1.0 } },   // r8v2: t rises past L60
  tollRef: 0.9,   // 1.7 (M11): a TOLL level's under-curve floor and enrage extra use tollRef·E_boss as the curve
  milestoneMult: 1.25,
  milestones: [5, 10, 15, 20, 25, 30],
  hpRound: 50,
  rotation: ['hulk', 'hulk', 'hulk', 'hulk', 'spitterQueen', 'hulk', 'hulk', 'spitterQueen', 'hulk', 'juggernaut',
             'spitterQueen', 'hulk', 'juggernaut', 'spitterQueen', 'colossus', 'hulkTwins', 'juggernaut', 'spitterQueen', 'juggernaut', 'colossusPrime',
             'hulk', 'spitterQueen', 'juggernaut', 'colossus', 'hulkTwins', 'spitterQueen', 'juggernaut', 'colossus', 'hulkTwins', 'colossusPrime'],   // index = L − 1 (r8: Twins L16)
  approachZ: -45,                                 // walks out of the fog at 45 m
  holdZ: [-12, -10, -8],                          // hold distance per phase (own speed = −roadSpeed)
  twinOffsetX: 3.0,                               // twins stand at x ±3.0 (clamped to the road)
  twinStaggerZ: 1.5,                              // extra: the second twin holds 1.5 m further back (two readable silhouettes)
  coreY: 4.5,                                     // aim point / core height (m)
  radius: 1.6,                                    // hit capsule radius (m)
  hitYRange: [0.45, 0.95],                        // extra (QA ENE-13): cosmetic bullet impact height band as a fraction of coreY (hit tests stay XZ)
  rigHeight: 7,                                   // every rig is ~7 m tall (GDD §7 "7 m rig")
  phaseThresholds: [0.6, 0.25],                   // HP bar ticks / phase 2 and 3 entry (fraction)
  hpChunk: 0.05,                                  // HP bar falls in 5 % chunks (GDD §7)
  plates: 4,                                      // armour plates that fly off at phase 2
  // extra (boss.js movement / attack feel): own walk speed added to roadSpeed while closing from approachZ to the hold,
  // proportional gain easing onto the hold z, 'arrived' tolerance, first attack after boss:fight, recovery after
  // an attack, charge/lane defaults when a phase omits speed/duration (GDD §7 Hulk charge "1 s, 6 m/s"), the z a
  // charging boss never crosses, the stomp telegraph ring radius, triple-spit flank offset, ±splash jitter (ctx.rng),
  // acid-rain target box relative to squad.centerZ, minion bursts spawn this far behind the boss.
  // approachSpeed closes −45 → ≈ −17 m during the 2.4 s intro; attacks are allowed within attackRangeM of the squad
  // front; firstAttackDelay counts from boss:fight; charges lunge at their speed in the squad frame up to chargeStopZ;
  // rainBox z is relative to the boss target line (squad front − 1 m).
  approachSpeed: 8.0, holdGain: 2.5, arriveM: 3.0, firstAttackDelay: 0.8, recoverSeconds: 0.6, attackRangeM: 30,
  retreatSpeed: 3.0,                              // extra: max m/s walking back (−z) to the hold after a charge / onto a farther hold
  gaitRefMs: 3.0,                                 // extra: from this road-relative speed on the chains sway as far as they do
  phaseEntryCool: 1.0,                            // extra: the phase's basic attack fires ≤ 1 s after a phase change
  targetZ: -1.0,                                  // extra: boss telegraphs / splashes land on this line (squad front z 0 − 1 m: above the letterbox)
  introSparkEvery: 0.1,                           // extra: s between the cosmetic sparks of bullets hitting the boss during the intro
  chargeDefaults: { speed: 6, duration: 1.0 }, chargeStopZ: -5.0, stompRadius: 4.5,
  spit3SpreadM: 1.8, spitJitterM: 0.3, rainBox: { halfX: 3.5, zBack: -1.5, zFwd: 0.5 }, minionSpawnBehindM: 6,
  // extra: boss glob InstancedMesh (geometry = models.geo.glob). 1.8.0: a ball leaves the drawn mouth leaveS s after the
  // rules let it go, `small` of its size, full-grown growS s later; height of its arc (m): a volley (the middle ball, the outer two) flies out level, never
  // over his eyes, the rain up out of the picture
  glob: { pool: 12, scale: 1.1, leaveS: 0.05, small: 0.3, growS: 0.15, flat: [2.2, 1.7], rain: 9 },
  // extra: the thrown car: height of its arc, launch height until it is first drawn (then his hands hold it), height of its middle on its wheels (m). 1.8.0: at the blow it is
  // squashed for flatS s (by `flat` at most), then it bounces off in `s` s, `up` m high, to x = ±side, z: outside the picture, below it in a wide window
  car: { arcHeight: 4.5, launchY: 5.5, restY: 0.8, bounce: { flatS: 0.1, flat: 0.5, s: 0.95, up: 3, side: 6, z: 14 } },
  blobShadowScale: 4.0,                                                          // extra: Low-tier blob disc scale under a 7 m rig
  // extra: core pulse Hz / scale, chain sway (rad, Hz), core point light, lerpExp rates (1/s) for x during a charge, x home and yaw,
  // the pulse of the Colossus's shield bubble, of the sacs (GDD §7 Spitter Queen 'pulsing sacs')
  anim: {
    corePulseHz: 1.4, coreScale: 0.12, chainAmp: 0.18, chainHz: 1.3,
    lightIntensity: 20, lightDistance: 22, lightDecay: 2,   // QA ENE-18: 40 → 20 (lights the road / squad, not the torso)
    lightOffsetZ: -1.0,                           // extra (QA ENE-18): core light offset along the boss's facing (m); −1 = just inside the torso behind the core: the
                                                  // forward-facing torso is back-facing to it (no shadows) so it lights the road / squad / minions, not its own chest (+1.5 painted the Queen's belly orange)
    chargeXRate: 10, homeXRate: 3, yawRate: 4,
    shieldPulseHz: 0.9, shieldOpacity: 0.26, shieldOpacityPulse: 0.08, sacPulseHz: 1.1,
  },
  // safety valve: advance to 3 m after 45 s, chew 3 soldiers/s (endless / mini-bosses). r8 campaign ENRAGE: after 20 s (26 s on
  // a finale) the boss chews round(chew·(1 + rampPerSec·n)) in second n, chew = max(perSec, round(perSecFrac·E_boss)); slow
  // archetypes add extraByArchetype s, in full from extraFull·E_boss and none below extraFrom·E_boss (r8v2: Twins won 3 of 15)
  valve: { after: 45, z: -3, perSec: 3, campaign: { after: 20, afterMilestone: 26, perSecFrac: 0.05, rampPerSec: 1.0,
    extraByArchetype: { colossus: 6, colossusPrime: 6, hulkTwins: 8 }, extraFrom: 0.8, extraFull: 0.95 } },
  intro: { roarAt: 0.95, nameCard: 1.5, invuln: 2.6, fightAfter: 2.4, roadLerp: 1.0 },   // s
  minionBurst: { every: 4, count: 6 },            // phase-1 walker bursts
  lastHorde: 10,                                  // phase-3 horde size
  death: { slowmo: 0.25, slowmoTime: 1.2, resultsAfterMs: 3000 },
  endlessRotation: ['hulk', 'juggernaut', 'spitterQueen'],
  archetypes: {
    hulk: {
      name: 'HULK',
      // round 7 (r7): slam radius 3 → 1.8 m. The ring is centred on the squad's x and its hit test is x-only, while the squad
      // centre moves within ±WORLD.steerRange (2.1 m): at r 3 no position with |x| < 0.9 m could escape. 1.8 = 2.1 − a 0.3 m
      // margin, the widest ring every road position can steer out of inside the 0.8 s telegraph (r7 balance:0)
      phases: [
        { until: 0.6,  attack: 'slam', interval: 5, kills: 3, campaignKillsPct: 0.05, min: 3, killsPerLevel: 0.5, radius: 1.8, telegraph: 0.8 },   // r8: campaign 5 % of C
        { until: 0.25, onEnter: [{ attack: 'charge', killsPct: 0.08, min: 3, width: 2.5, telegraph: 1.2, speed: 6, duration: 1.0 }, { spawn: { runner: 6 } }],
          attack: 'slam', interval: 5, kills: 3, killsPerLevel: 0.5, radius: 1.8, telegraph: 0.8 },
        { until: 0,    onEnter: [{ spawn: { brute: 2 } }], attack: 'slam', interval: 3, kills: 3, killsPerLevel: 0.5, radius: 1.8, telegraph: 0.8 },
      ],
    },
    spitterQueen: {
      name: 'SPITTER QUEEN',
      phases: [
        { until: 0.6,  attack: 'spit3', interval: 2.5, kills: 1, kills2FromLevel: 10, campaignKillsPct: 0.02, preview: 1.0 },
        { until: 0.25, onEnter: [{ attack: 'rain', splashes: 8, duration: 3 }], attack: 'spit3', interval: 2.5, kills: 1, kills2FromLevel: 10, campaignKillsPct: 0.02, preview: 1.0 },
        { until: 0,    onEnter: [{ spawn: { crawler: 10 } }], attack: 'spit3', interval: 1.6, kills: 1, kills2FromLevel: 10, campaignKillsPct: 0.02, preview: 1.0 },
      ],
    },
    juggernaut: {
      name: 'JUGGERNAUT',
      phases: [
        { until: 0.6,  attack: 'stomp', interval: 3.5, killsPct: 0.04, min: 3, telegraph: 0.6 },
        { until: 0.25, onEnter: [{ attack: 'car', killsPct: 0.12, min: 4, band: 3, telegraph: 1.2 }],
          attack: 'lane', interval: 4, width: 2.5, telegraph: 1.2, killsPct: 0.08, min: 3 },
        { until: 0,    onEnter: [{ platesOff: true, damageMult: 1.5 }], attack: 'stomp', interval: 2.2, killsPct: 0.04, min: 3, telegraph: 0.6 },
      ],
    },
    colossus: {
      name: 'COLOSSUS',
      // round 7 (r7, balance:4): the milestone Colossus was the shortest, least dangerous fight — a 40-hit shield (≈ 1 s at the
      // 40 hits/s gauge intake), one attack per 6 s and a flat 10-kill slam (1–3 % of a 400 squad). Now: shield 120 hits (≈ 3 s;
      // Prime 160, ≈ 4 s), one attack per 4.5 s (3 s in phase 3), and a slam of 5 % of C (min 3) + L/2 — 27 at L15 with 400
      // soldiers — on the dodgeable 1.8 m ring
      shieldHits: 120, shieldPct: 0.15, shieldRegenPerSec: 0.02,
      cycle: ['slam', 'spit3', 'charge'],                     // 'cycle' = the next entry of `cycle`, one per interval
      slam:   { radius: 1.8, killsPct: 0.05, min: 3, killsPerLevel: 0.5, telegraph: 0.8 },
      spit3:  { kills: 1, kills2FromLevel: 10, preview: 1.0 },
      charge: { killsPct: 0.08, min: 3, width: 2.5, telegraph: 1.2, speed: 6, duration: 1.0 },
      phases: [
        { until: 0.6,  attack: 'cycle', interval: 4.5 },
        { until: 0.25, onEnter: [{ shield: 0.15 }], attack: 'cycle', interval: 4.5 },
        { until: 0,    attack: 'cycle', interval: 3 },
      ],
    },
    hulkTwins:     { base: 'hulk', name: 'HULK TWINS', twins: true, hpSplit: 0.55 },          // each twin 0.55× (pair = 1.1×); one bar shows the sum
    colossusPrime: { base: 'colossus', name: 'COLOSSUS PRIME', hpMult: 1.25, shieldHits: 160 },   // hpMult never stacks with the milestone ×1.25; r7: shield 60 → 160 hits
  },
});

// ==== BOSS_LOOK ==============================================================================
// 1.8.0: the sculpted bosses (bosskit.js tools, bossforms.js shapes, bossrig.js rig, boss.js builder). Drawing only: no rule reads it.
//  forms  archetype → its form per unit (the Twins are two bodies)
//  build  the builder's time (ms): runMs per frame of a running level, after its first startFrames frames (they have enough to do), where
//         a frame that already took longMs waits (at most maxSkips in a row); idleMs per idle slot of a menu; lowCells = the cell size
//         factor on Low (about 60 % of the triangles), coarse = the one a form that fails gets a second try with (then the zombies' Brute stands in for him)
//  light  what sets him off from the background on every tier, per district and by day / night: [key light on his skin, strength, rim
//         around him, strength] — uniforms, packed with the district (render.js), no light of its own
//  mood   how a hit (flash, flashR m around it), the wind-up of an attack (windup …) and rage brighten his own colours: skin, raw flesh, eyes, sacs, core
//         (gains; …White = how far the core goes toward white-hot); eyes, core, sacs [from, to] = their brightness at rest (sacs breathe at
//         BOSSES.anim.sacPulseHz); burst = the light out of a dying one; shield = its size over the body's bounds, bubble = its strength in the middle (he stays
//         visible) and what its edge adds
//  car    a thrown car: hold = the share of its flight in which it is still in his hands (he lifts it)
//  life   (1.8.0) what goes on by itself under every act and blow (bossacts.js Show): stance = the share of a walking cycle a foot stands, stride =
//         half a step over the leg's length, lift, liftRage = how high he lifts his feet (m), the more in rage; arms = their swing (rad);
//         breath, breathRage (rad/s); look = how much of the way to the squad his head turns, lookRate (1/s)
//         how fast; trail = how fast forearms and hands follow the arms (1/s); tremble = in rage;
//         walk (its clock: 2π a cycle), stand, idle (1.3 rad/s), breathing: waves, each 'channel far rate start' (bossacts.js CHANNELS)
//  show   (1.8.0) his acts' effects: trauma of a step (per metre of its radius), of a roar; spew = the speed of goo from his jaw
//         (m/s); in rage a puff of steam every ventEvery s, and how it looks; clip = tracers nearer than this to the entrance's camera are hidden (m), five times as far while it stands before him;
//         view = what the entrance's camera lines (bossacts.js CAMERA) are written for: a head that ends top m up, an HP bar that ends at this share of the picture, he fills `room` of it below
//         (another head, a lower bar: from further away); apart = a twin who dies beside his brother gets this far from him, but steps at most so far, not further out than x (m); the head of a dead boss goes to the side of the road where the squad will not be in
//         `ahead` s (a twin's to his own if his brother lives or died within `pair` s of him) and comes to rest beside the count plate, `lane` of the way from it to the kerb (or to `rim` m before the picture's edge); it pops under the squad's boots
//         (`boots`: metres before its front row, metres beside it) or `stay` s after the act, unless it has ridden out of the picture (beyond z = gone)
//  torn   (1.8.0) a torn plate: toUs = the one that leaves the picture at its edge, near m before the lens, after flight s; no piece reaches further than reach m (it shrinks to that, shrink / s); the others: side, up, front / back, away (he dies)
//         (m/s); spin (rad/s), gravity, bounce, rest = where it touches the road (m), seconds = the longest it is seen; sparks as it comes off
export const BOSS_LOOK = deepFreeze({
  forms: { hulk: ['hulk'], spitterQueen: ['queen'], juggernaut: ['juggernaut'], colossus: ['colossus'], hulkTwins: ['twinA', 'twinB'], colossusPrime: ['prime'] },
  build: { runMs: 1.6, startFrames: 60, longMs: 9, maxSkips: 3, idleMs: 8, lowCells: 1.35, coarse: 2 },
  mood: { flash: 1.3, flashR: 1, windupGlow: 1.2, windupFlesh: 1.0, windupEyes: 0.9, windupCore: 0.7, windupSacs: 1.1, windupWhite: 0.08, rageFlesh: 1.5, rageSkin: 0.25,
          rageEyes: [1.7, 0.6, 0.4], rageCore: 0.35, rageWhite: 0.06, burst: 1.6, eyes: 0.95, core: 0.6, sacs: [0.5, 0.62], boil: [0.6, 1, 0.7], shield: 1.18, bubble: [0.3, 2.2] },
  car: { hold: 0.3 },
  life: { stance: 0.62, stride: 0.5, lift: 0.42, liftRage: 0.25, arms: 0.5, breath: 2.6, breathRage: 2.6, look: 1.4, lookRate: 2.6, trail: [11, 6], tremble: 0.09,
          walk: 'down .11 2 .82 sway .28 1 -.38 roll -.1 1 -.38 crane .08 1 -.1 twist .1 1 -1.6 tilt .1 1 .9 outL .1 1 -.38 outR -.1 1 -.38',
          stand: 'sway .22 1.4 0 roll -.075 1.4 0 crane .07 1.4 .3 twist .06 1.4 -1 down -.05 2.8 1.57',
          idle: 'armL .12 .9 0 armR -.12 1.1 0 look .12 .83 1 tilt .06 .67 0 nod .05 1.3 0',
          breathing: 'puff .02 1 0 chest -.055 1 0 outL .06 1 -.3 outR .06 1 -.3 nod .045 1 -.9' },
  show: { step: 0.07, roar: 0.35, spew: 6, ventEvery: 0.1, steam: { size: 0.8, life: 0.8, spread: 0.5, vx: 1.8, vy: 3.6, colorIdx: 9 }, clip: 4, view: { top: 5.8, bar: 0.16, room: 0.64 }, apart: [4.4, 3, 3.6], ahead: 2, pair: 1.2, lane: 0.7, rim: 0.7, boots: [0.6, 0.5], stay: 2, gone: 9 },
  torn: { toUs: 0, flight: 0.7, near: 6, reach: 0.9, shrink: 5, side: 5.5, up: 7.5, front: 3.5, back: -1, away: 7, spin: 9, gravity: 14, bounce: 0.42, rest: 0.3, seconds: 2.6, sparks: 10 },
  light: {
    sunset:   { day: [0xFFC796, 1.5, 0xFF9A50, 1.2], night: [0xA8B8E8, 1.1, 0x7FA0FF, 1.6] },
    overcast: { day: [0xE4ECF4, 1.2, 0xDCE8F4, 1.0], night: [0xA8B8E8, 1.1, 0x7FA0FF, 1.6] },
    night:    { day: [0xA8B8E8, 1.1, 0x7FA0FF, 1.6], night: [0xA8B8E8, 1.1, 0x7FA0FF, 1.6] },
    toxic:    { day: [0xF4F0B0, 1.3, 0xE8F48C, 1.1], night: [0xA8B8E8, 1.1, 0x7FA0FF, 1.6] },
    ash:      { day: [0xFFC0A0, 1.4, 0xFF7A40, 1.4], night: [0xA8B8E8, 1.1, 0x7FA0FF, 1.6] },
    frozen:   { day: [0xEAF2FF, 1.1, 0xFFFFFF, 0.9], night: [0xA8B8E8, 1.1, 0x7FA0FF, 1.6] },
    tide:     { day: [0xF6FBEA, 1.2, 0xCFF4EC, 1.0], night: [0xA8B8E8, 1.1, 0x7FA0FF, 1.6] },
    blossom:  { day: [0xFFEAD8, 1.2, 0xFFD0DC, 1.0], night: [0xA8B8E8, 1.1, 0x7FA0FF, 1.6] },
  },
});

// ==== WEAPONS ================================================================================
// GDD §8.1; ARCHITECTURE §6.11 / §8.4. Keys are the weapon ids minus the 'weapon.' prefix (every entry
// also carries its full `id`). A weapon replaces the squad's fire for `duration` s (rocket/rail keep
// rifle fire at `rifleKeep`); gate hits are weighted (×w) and subject to GATE_RULES.intakePerSec.
// `tracer` = HDR linear RGB (PALETTE.tracer); `color` (extra) = sRGB hex for the J13 screen-edge glow,
// the HUD pill and its icon.
export const WEAPONS = deepFreeze({
  shotgun: { id: 'weapon.shotgun', unlock: 1,  duration: 10, rateMult: 0.6, pellets: 5, fanDeg: 10, range: 14, dmgMult: 0.5, gateHits: 1,
             tracer: [3.0, 2.0, 1.0], color: 0xFF9A3C, sting: 'sting_shotgun',                        // 1.2/s × 5 pellets, ±10° fan, 14 m
             flashScale: 1.7 },                                                                       // extra: GDD §8.1 "wide flash" (× FIRE.muzzleFlash.size)
  minigun: { id: 'weapon.minigun', unlock: 3,  duration: 10, rateMult: 3,   spreadDeg: 5, dmgMult: 0.6, gateHits: 1, spinUp: 0.4,
             tracer: [3.4, 2.6, 0.35], shake: 0.03, color: 0xFFE84A, sting: 'sting_minigun',          // rate ×3 → 3× gate hits/s; "thin yellow tracers" (blue ≈ 0 so ACES keeps it yellow)
             tracerScale: 0.6,                                                                        // extra: tracer cross-section × 0.6 (thinner than the rifle's, GDD §8.1)
             flashScale: 0.8, spinFrom: 1 },                                                        // extra: thin rapid flashes; rate multiplier at t = 0 of the spin-up (ramps to rateMult)
  rocket:  { id: 'weapon.rocket',  unlock: 10, duration: 8,  every: 0.6, speed: 22, splash: 2.5, dpsSeconds: 1.0, rifleKeep: 0.5, gateHits: 8,
             trauma: 0.3, fovKick: 4, maxRange: 30, pool: 8, color: 0xFF6A2A, sting: 'sting_rocket',    // 1 rocket / 0.6 s from the blob centre
             // extra (weapons.js visuals / tests): launch flare scale, launch height above the helmets (m), swept-test radius (m),
             // ARCH §6.11/§7 splash reach onto an armed panel ("within 1.8 m (x) and 1.0 m (z)"), smoke-trail cadence (s) and
             // puff look, exhaust origin behind the rocket centre (m), exhaust cone (m, HDR gain), roll rate (rad/s)
             flashScale: 2.4, launchY: 1.7, radius: 0.2, gateReach: { x: 1.8, z: 1.0 },
             // smoke trail puffs use the light-tan dust tint (FX_COLOR.dust) so they read on the dark asphalt; meshScale × the
             // models rocket (tailM and the swept radius stay in unscaled metres; the exhaust origin scales with the mesh);
             // flame.hdr = linear HDR colour of the additive exhaust cone (GDD §8.1 "smoke trail, orange burst")
             // smoke.colorIdx = FX_COLOR.dust (index 8 of fxmaterials.js FX_COLORS = PALETTE.fx.dust; WPN-10: data key instead of a weapons.js mirror)
             smokeEvery: 0.03, smoke: { size: 0.8, life: 1.2, spread: 0.35, rise: 0.6, colorIdx: 8 },
             tailM: 0.33, flame: { len: 1.2, radius: 0.16, hdr: [3.0, 1.4, 0.35] }, meshScale: 1.6, spin: 9 },
  railgun: { id: 'weapon.railgun', unlock: 11, duration: 6,  every: 1.2, halfWidth: 0.4, dpsSeconds: 3.0, rifleKeep: 0.5, gateHits: 10, flash: 0.08,
             tracer: [2.0, 3.6, 4.0], color: 0x9FDCFF, sting: 'sting_rail',                           // bolt through the whole road, 0.8 m wide
             // extra (weapons.js visuals): bolt flare scale, bolt visual life (s), lightning polyline segments / lateral jitter (m) /
             // re-roll interval (s), core radius and arc thickness (m), arc HDR gain (× tracer), J21 80 ms screen-flash opacity,
             // muzzle sparks per bolt
             flashScale: 2.4, boltSeconds: 0.22, segments: 24, jitterM: 0.3, rejitterS: 0.035, coreRadius: 0.09, arcThickness: 0.05,
             arcGain: 1.0, flashAlpha: 0.55, sparks: 8 },
  laser:   { id: 'weapon.laser',   unlock: 14, duration: 8,  perBeam: 5, minBeams: 2, maxBeams: 8, halfWidth: 0.25, dpsMult: 2.0, gateHitsPerSec: 10,
             tracer: [0.5, 2.6, 3.2], color: 0x4AF0FF, sting: 'sting_laser',                          // one cyan beam per 5 visible shooters, 0.5 m line (GDD §8.1; §15's magenta amended to cyan)
             // extra (weapons.js visuals / tests): beam core / glow radius (m), glow gain (× tracer), ± radius flicker, vertical
             // slabs approximating a boss-aimed beam for damageInLine, impact spark cadence (s) and count, render.lights.laser
             // while a laser is active (intensity, distance m, y m, z m ahead of the front row)
             // glowGain: halo gain while bloom is on (bloom already haloes the HDR core; 8 overlapping halos washed gates and
             // the count label) / on Low where the halo stands in for bloom (GDD §16)
             coreRadius: 0.045, glowRadius: 0.12, glowGain: { bloom: 0.1, low: 0.25 }, flicker: 0.22, aimSlabs: 3, sparkEvery: 0.07, sparks: 2,
             light: { intensity: 2.5, distance: 10, y: 1.4, z: -1.5 } },
});

// ==== GEAR ===================================================================================
// GDD §8.2; ARCHITECTURE §6.11 / §8.4. duration Infinity = until consumed / rest of level (no HUD pill).
export const GEAR = deepFreeze({
  armor:   { id: 'gear.armor',   unlock: 2,  platesCap: 50, costBrute: 3, costSpit: 1, absorbs: ['bite', 'spit'], duration: Infinity, color: 0x2E9BFF },   // plates = min(C, 50)
  magnet:  { id: 'gear.magnet',  unlock: 16, radius: 5.0, baseRadius: 1.2, duration: Infinity, color: 0xC77DFF },                                          // second magnet pays PICKUPS.duplicateCoins
  chip:    { id: 'gear.chip',    unlock: 20, duration: 20, rateBonus: 0.4, tracerTint: [1.5, 3.6, 4.0], color: 0x4AF0FF },                                 // fire rate +40 %, tracers tint cyan
  booster: { id: 'gear.booster', unlock: 17, duration: 20, dmgBonus: 0.5, numberColor: 0xFFB02E, color: 0xFFB02E,                                         // damage +50 % (not gate hits), orange numbers
             tracerScale: 1.7 },                                                                                                                         // extra: GDD §8.2 "thicker tracers"
});

// ==== TROOPS =================================================================================
// GDD §8.3; ARCHITECTURE §6.6 / §7 / §8.4. Rest of level, one of each (duplicates pay PICKUPS.duplicateCoins).
// Every key is a troop entry EXCEPT `anim` (extra: troops.js feel / animation literals): iterate troop ids through
// PICKUPS.items or explicit lists, never Object.keys(TROOPS).
export const TROOPS = deepFreeze({
  sniper: { id: 'troop.sniper', unlock: 5,  every: 1.5, dmg: 40, bossMult: 0.5, slot: 'rear', crateH: 0.25,                        // 40·hz·d to the highest-HP zombie; boss ×0.5; stands on a 0.25 m crate (extra; 0.5 → 0.25 round-2 CHR-9)
            hitY: 1.0, shieldWeight: 1, scale: 1.05,                                                                                // extra: ARCH §6.6/§7 zombies.damage(…, 1.0, …); GDD §7 shield gauge "sniper 1"; scale = troop mesh scale (extra, readability; 1.4 → 1.05 round-2 CHR-9: sniper + crate ≤ 1.3 soldier columns)
            bossCapFrac: 0.05 },                                                                                                    // (new) round-3 verify (r3-balance-audit §5): a boss shot is at most 5 % of the boss's max HP (before profile.bossDamage) — the wave hz carries endless's design multiple and pressure, the mini-boss HP does not, and one uncapped shot took 95–110 % of an endless mini-boss (and up to ≈ 80 % of the L5 table HP)
  medic:  { id: 'troop.medic',  unlock: 6,  every: 4, pct: 0.02, min: 1, capPerLevel: 60, slot: 'centre', scale: 1.4 },            // +max(1, ceil(0.02·C)) while C < E(z), ≤ 60 per level
  flamer: { id: 'troop.flamer', unlock: 8,  coneDeg: 25, range: 13, dps: 6, burnBonus: 0.2, burnSeconds: 2, slot: 'front', emitPerSec: 30, scale: 1.4 },    // 6·hz·d DPS in a 25° cone, never below 25 % of a zombie's base HP (round-2 CHR-12: 15 → 6 + the HP floor in troops.js — the trooper took ≈ 70 % of kills; the cone burns and softens, bullets kill; the trooper took ≈ 70 % of kills; GDD §8.3 support role); range 7 → 13 m (GDD §8.3 amendment: the 7 m cone never engaged, CHR-8); flame particles 30/s (extra)
  drone:  { id: 'troop.drone',  unlock: 15, rate: 4, dpsFraction: 0.05, hover: 5.2, slot: 'above', scale: 1.4,                     // 4 shots/s, 5 % of squad DPS each, runners first; hover 3 → 5.2 m (round-2 CHR-9: above the count label)
            tracerDropM: 8 },                                                                                                       // extra: drone tracers descend to FIRE.bullet.y over 8 m (cosmetic; hit tests are XZ)
  apc:    { id: 'troop.apc',    unlock: 21, poolBase: 20, poolPerLevel: 2, width: 2.4, length: 3.4, ahead: 3.5, explodeRadius: 3, explodeDpsSeconds: 2, slot: 'ahead',
            crushRadius: 1.4, crushOffsetZ: -1.7,                                                                                   // pool 20 + 2·L bites; crush circle per ARCH §7 (extra keys)
            crushDamage: 9999, removeReason: 'destroyed', scale: 1.0 },                                                             // extra: ARCH §6.6/§7 damageInCircle(…, 9999, 'crush'); troop:remove.reason at pool 0; scale 1 keeps the mesh = the width × length hit box; ahead 2.5 → 3.5 m (round-2 CHR-9: clears the label and the front rows)
  // extra: troops.js feel / animation literals (troops.js reads this object as its ANIM; round-2 cross-group: the old
  // local mirror is gone) — follow / yaw lerpExp rates (1/s), snap distance (m), lean (rad per m/s), recoil decay (1/s),
  // sniper kick (m) and aim hold (s), drone bob / rotor / tilt / LED / lag / muzzle drop / perch, medic offset and cross
  // glow pulse, flamer offset / activation margin / aim / volley / HP floor / pilot flame / jet look / sway, sniper flank
  // perch, APC wheel radius, bob, roll, flinch, smoke and headlight flicker, rotor-disc flicker, particles per muzzle
  // flash, Low-tier blob-shadow scales.
  anim: {
    followRate: 10, yawRate: 9, snapDist: 6, leanPerMs: 0.035, recoilDecay: 9,
    sniperKick: 0.18, sniperAimHold: 0.9,
    droneBobAmp: 0.18, droneBobHz: 0.55, droneRotorRps: 7, droneTiltPerMs: 0.06, droneTiltMax: 0.35, droneRecoil: 0.08, droneLedHz: 2.0,
    droneLagRate: 5, droneMuzzleDrop: 0.3,
    droneAhead: 2.5,                         // m ahead of the blob centre (round-2 CHR-9: with hover 5.2 m it reads above the count label)
    droneMaxX: WORLD.steerRange + 0.7,       // m world x ceiling: steered hard right, droneSideX would put the rotors off the portrait view
    droneSideX: 1.2,   // m right of the blob centre line (round-2 CHR-9: with hover 5.2 m, 2 m ahead of the blob centre, the drone clears a 4-digit
                       // count label and stays inside a 390 px portrait view; 2.2 m put its rotors off the right edge)
    medicXOffset: SQUAD.slotSpacing * 0.5, medicCrossHz: 1.0, medicCrossMin: 0.6, medicCrossMax: 1.6, medicHealFlash: 3.0, medicHealSparks: 6,
    flamerFrontOffset: -SQUAD.rowPitch, flamerActiveMargin: 3, flamePilotPerSec: 4, flameLife: 0.45, flameSize: 0.55, flameSpread: 0.22,
    flameRise: 1.5, flamerSwayAmp: 0.06, flamerSwayHz: 2.4,
    // CHR-8 engagement: the trooper swings the cone toward the nearest zombie ahead within flamerAimRange m (±flamerAimMaxYaw
    // rad, held flamerAimHold s); every flamerVolleyEvery s he lobs a narrow jet (visual
    // only) at a brute / spitter holding within flamerVolleyReach m (else the nearest within flamerAimRange) carrying
    // flamerVolleyShare × dps × every (round-2 CHR-12: every 0.5 → 1.0, share 0.6 → 0.5).
    flamerAimRange: 15, flamerAimMaxYaw: 0.6, flamerAimHold: 0.6,
    flamerVolleyEvery: 1.0, flamerVolleyReach: 19, flamerVolleyShare: 0.5, flamerVolleyParticles: 6,
    flamerHpFloor: 0.25,                     // round-2 CHR-12: the cone (and a jet at a non-ranged zombie) never takes a zombie below this fraction of ZOMBIES[type].baseHp · hz
    flamePilotReach: 1.0,                    // m the idle pilot flame reaches
    sniperSideMargin: 0.8,                   // m beyond the blob half-width: the sniper's crate stands on the blob's LEFT flank (round-2 CHR-9; replaces sniperRearMargin)
    sniperMinX: -(WORLD.steerRange + 1.0),   // m world x floor: a wide blob steered hard left would push the flank perch off the portrait view
    droneDiscFlicker: 0.25,                  // ± fraction of the rotor-disc opacity (blur flicker at droneRotorRps)
    apcWheelRadius: 0.45, apcBobAmp: 0.02, apcBobHz: 1.7, apcRollPerMs: 0.02, apcFlinch: 0.25, apcSmokeFrom: 0.6, apcSmokeMaxPerSec: 10,
    apcSparksAtHit: 3, apcSmokeRise: 1.6, apcSmokeLife: 1.1, apcSmokeSize: 0.7, apcLightMin: 1.2, apcLightMax: 2.2,
    muzzleParticles: 2, shadowScaleGround: 1.3, shadowScaleApc: 3.2, shadowScaleDrone: 0.9,
  },
});

// GDD §8.3 pickup schedule: index = L − 1; the level's newly unlocked special is guaranteed, after which it joins the bag.
// r8 teaching ladder (D9 + A14): null = no pickup debut; each special's `unlock` = its index + 1 (validate-levels).
export const PICKUP_SCHEDULE = deepFreeze(['weapon.shotgun', 'gear.armor', 'weapon.minigun', null, 'troop.sniper', 'troop.medic', null,
  'troop.flamer', null, 'weapon.rocket', 'weapon.railgun', null, null, 'weapon.laser', 'troop.drone', 'gear.magnet', 'gear.booster', null, null,
  'gear.chip', 'troop.apc']);

// ==== PICKUPS ================================================================================
// GDD §8 delivery, §9.1 coin lines/crates; ARCHITECTURE §6.10 / §8.4.
export const PICKUPS = deepFreeze({
  crate: { hitsToOpen: 5, size: 0.8, openOnContact: true, pool: 8,     // 0.8 m box, emissive seams; opens after 5 hits or on contact
           // extra (pickups.js look / feel; colours in PALETTE.crate): body height fraction (lid = the rest), lid overhang, emissive
           // seam width (m), ± yaw (rad, ctx.rngFx), J12 lid pop time (s) / flip angle (rad) / jump (m), per-hit white flash (s)
           // and scale punch, seam HDR glow (= RENDER.gateFrameEmissive) / pulse Hz / brightening with hits, open → shrink delay / time (s)
           bodyFrac: 0.7, lidOverhang: 1.04, seamWidth: 0.045, yawJitter: 0.15, lidPopSeconds: 0.35, lidAngle: 1.9, lidLift: 0.25,
           hitFlash: 0.08, hitPunch: 0.08, seamEmissive: 1.6, seamPulseHz: 1.2, seamHitGain: 1.5, vanishDelay: 0.45, vanishTime: 0.25,
           // extra (round-2 QA GAT-10): the per-hit flash is TINTED, not white — emissive += seam colour (HDR, × seamEmissive) ×
           // decay × hitFlashGain; it restarts at most every hitFlashRetrigger s, so sustained fire pulses instead of holding
           hitFlashGain: 0.35, hitFlashRetrigger: 0.15 },
  coinLine: { count: 8, gap: 1.2, value: 1 },                          // 8 × 1 c, 1.2 m apart, on one half (how often: LEVELS.curve.coinLineEveryGates)
  // extra (pickups.js coin look): radius / thickness / hover height / bob (m), bob Hz, spin rev/s, pulled coins fly to chest
  // height (m), cylinder radial segments
  coin: { radius: 0.22, thickness: 0.06, y: 0.55, bobAmp: 0.06, bobHz: 1.4, spinHz: 0.8, targetY: 0.9, segments: 14 },
  coinPool: 64,                                                        // extra: coin InstancedMesh capacity
  crateCoins: 10,                                                      // 'coins' crate payout
  collectRadius: 1.5,                                                  // crate opens on contact within 1.5 m
  coinCollect: 0.8,                                                    // a pulled coin is collected at ≤ 0.8 m
  magnetPull: 12,                                                      // m/s pull inside the magnet radius
  iconRise: 1.5,                                                       // item icon rises 1.5 m before flying to the HUD (J12)
  gateShare: 0.5,                                                      // 50 % of specials arrive by item lane, 50 % by crate
  perLevel: { base: 2, perLevels: 4, cap: 5 },                         // specials per level = min(5, 2 + floor(L/4))
  duplicateCoins: 25, replaceRefund: 25,
  // round 6 (owner playtest, lead decision): weapon pickups are stored, not started — a FIFO slot of this many weapons,
  // fired from the HUD FIRE button (weapons.storeWeapon / requestFire); a pickup into a full slot pays replaceRefund, and so
  // does each weapon still stored when the level is won
  weaponSlots: 2,
  items: ['weapon.shotgun', 'weapon.minigun', 'weapon.rocket', 'weapon.railgun', 'weapon.laser',
          'gear.armor', 'gear.magnet', 'gear.chip', 'gear.booster',
          'troop.sniper', 'troop.medic', 'troop.flamer', 'troop.drone', 'troop.apc', 'coins',
          'item.kit', 'item.kit2'],                                    // extra: every grantable item id (r8: + the kit items)
  // r8 (P1T): kind 'event' — pickups emits item:grant, level.js adds the kits to run.kits for the hold (HORDE_GEN.run's items)
  eventItems: { 'item.kit': { kind: 'event', kits: 1 }, 'item.kit2': { kind: 'event', kits: 2 } },
});

// ==== UPGRADES / ECONOMY / STARS / SCORE =====================================================
// GDD §9.2 shop (5 upgrades × 10 ranks); ARCHITECTURE §6.15 / §8.5. Keys = save.upgrades ids; NO other
// keys may be added here (save.profile() and the shop iterate this object). `effect(n)` = value at rank n,
// `fmt(v)` = display string; `desc` (extra) = what a rank really buys: round 7 (r7, from balance:8) a line on the card
// itself (it was only the card's hover title, which a touch player never sees). Honest: coin multiplier counts kills
// and bosses only (ECONOMY.coinMultSources), and a line says what a rank does, never how much of a fight it wins: a boss's
// HP follows the shop — BOSSES.shopScale m^(0.9·min(1, C/E_boss)) cancels most of a damage rank on the curve, less below
// it — and in the campaign the weak floor (BOSSES.ttkBand.weakMin, level._bossTtkBand: every boss lives ≥ 11·m^−0.1 s
// against the squad's fire, at any squad size; it binds from L13 under the curve) cancels most of a rank for a small squad
// too. A no-break space before an em dash, like HINTS, so a wrapped line never starts with it. r7 final fix (lead
// decision 2): boss damage "Every shot at a boss hits harder" (round 3's "Bosses fall faster — best for a small squad"
// stopped being true with the weak floor; round 2 said "… best when your squad is small")
export const UPGRADES = deepFreeze({
  squad:      { name: 'Start squad',     desc: 'More soldiers at the start line',  base: 150, ranks: 10, effect: n => 5 + 2 * n,           fmt: v => `${v} soldiers`, fmtDelta: (a, b) => `${a} → ${b} soldiers` },   // fmtDelta: one-line shop caption, unit printed once
  fireRate:   { name: 'Fire rate',       desc: 'Every soldier shoots faster',      base: 200, ranks: 10, effect: n => 2.0 * (1 + 0.1 * n),  fmt: v => `${v.toFixed(1)}/s` },
  damage:     { name: 'Damage',          desc: 'Every bullet hits harder',         base: 200, ranks: 10, effect: n => 1 + 0.15 * n,         fmt: v => `×${v.toFixed(2)}` },
  coinMult:   { name: 'Coin multiplier', desc: 'More coins from kills and bosses', base: 120, ranks: 10, effect: n => 1 + 0.10 * n,         fmt: v => `×${v.toFixed(1)}` },
  bossDamage: { name: 'Boss damage',     desc: 'Every shot at a boss hits harder', base: 180, ranks: 10, effect: n => 1 + 0.15 * n,         fmt: v => `×${v.toFixed(2)}` },
});

/** Cost of rank n (1..10) of an upgrade: round10(base · ECONOMY.upgradeGrowth^(n−1)) — GDD §9.2 (round 7: growth 1.35, was 1.4). */
export const upgradeCost = (id, n) => round10(UPGRADES[id].base * Math.pow(ECONOMY.upgradeGrowth, n - 1));

// GDD §9.1 income; ARCHITECTURE §6.16 / D1. coinMult applies to sources 'kill' and 'boss' only;
// replay/endless ×0.6 applies to every source; the level/star bonus is credited as source 'bonus'.
export const ECONOMY = deepFreeze({
  kill: { walker: 1, runner: 2, crawler: 1, brute: 15, spitter: 6 },
  // (new) round 7 (r7 balance:9, GDD §9.2): price growth per shop rank, read by upgradeCost (was the literal 1.4). Grand total
  // 46 390 c (59 360 at 1.4): a player who clears every level once maxes the shop around L28–30 (GDD §9.1), not L31–34
  upgradeGrowth: 1.35,
  bossCoins: L => 15 + 5 * L,                   // round-3 QA LVL-23: was 30 + 10·L (skill-independent income halved; survivors and stars pay instead)
  gatePass: 3,                                   // = GATE_RULES.coins.pass
  levelBonus: L => 20 + 10 * L,                  // round-3 QA LVL-23: was 40 + 20·L; × (1 + starBonus[stars]): 3★ pays the old 40 + 20·L
  starBonus: [0, -0.5, 0, 1.0],                  // index = stars: level bonus × (1 + this) — 1★ ×0.5, 2★ ×1, 3★ ×2 (round-3 QA LVL-23; was 0 / +50 % / +100 %)
  failBonusFrac: 1.0,                            // (new) QA LVL-21 (GDD §9.1): game over also pays levelBonus(L)·failBonusFrac·fraction reached ('bonus'); round 3: 1.0 (the level bonus halved)
  survivorCoins: 1.4, survivorFrom: 0.6,         // (new) round-3 QA LVL-23 (GDD §9.1): + this per survivor beyond survivorFrom·E_boss, with the level bonus ('bonus')
  bossFightKillMult: 0.25,                       // (new) round-3 QA LVL-23 (GDD §9.1): kill coins during a campaign boss fight × this (a longer fight must not pay more)
  replayPayout: 0.6, endlessPayout: 0.6,
  gameOverKeep: 0.5,
  duplicate: 25,                                 // = PICKUPS.duplicateCoins / replaceRefund
  coinMultSources: ['kill', 'boss'],             // extra: ARCH D1
  // extra: coin:pickup.source → run.breakdown key (ARCH §6.16). Round 7 (r7, explain:7): a duplicate pickup and a refunded
  // weapon are pickups ('piles', the results' "Pickups" chip), so 'bonus' holds only the level bonus — the results split it
  // into its star part and its survivor part (level._commitWon breakdown.bonusStars / bonusSurvivors)
  breakdownOf: { kill: 'kills', gate: 'gates', max: 'gates', pile: 'piles', crate: 'piles', boss: 'boss', duplicate: 'piles', refund: 'piles', bonus: 'bonus' },
});

// GDD §9.3 stars: 1★ boss killed, 2★ survivors ≥ 0.5·E_boss, 3★ ≥ three(L)·E_boss.
// r8v2: three(L) = 0.8 on L1–5, 0.9 on L6–9, 0.95 from L10 (threeByLevel = [[toLevel, frac], …])
export const STARS = deepFreeze({ two: 0.5, three: 0.95, threeByLevel: [[5, 0.8], [9, 0.9]] });
/** r8v2: the run's 3★ fraction of E_boss at campaign level L (STARS.threeByLevel, else STARS.three). */
export function starThree(L) {
  const t = STARS.threeByLevel;
  if (t && Number.isFinite(L)) for (let i = 0; i < t.length; i++) if (L <= t[i][0]) return t[i][1];
  return STARS.three;
}

/**
 * Round 7 (r7, explain:0): survivors needed at the boss kill for k stars on a level whose E_boss is `eBoss` — 0 for 1★
 * (the boss kill alone), ceil(STARS.two·E_boss) for 2★, ceil(starThree(L)·E_boss) for 3★ (r8v2: L = the campaign level; no L
 * = STARS.three) (the −1e-9 keeps an exact product
 * from rounding up). level._commitWon awards the stars with it and the results / title captions print it, so the
 * threshold shown can never disagree with the stars awarded (same result as `survivors ≥ k·E_boss` for every reachable
 * pair: E_boss 5…600 in steps of 5 × survivors 0…700).
 * r8: eBoss = the run's target (a type's eTarget); threeFrac > 0 replaces starThree(L) (HORDE 0.9).
 */
export function starNeed(eBoss, k, L, threeFrac) {
  if (!(k > 1) || !(eBoss > 0)) return 0;
  return Math.ceil((k >= 3 ? (threeFrac > 0 ? threeFrac : starThree(L)) : STARS.two) * eBoss - 1e-9);
}

// GDD §9.3 score = kill·Σ kill coins + peak·peakSquad + survivor·R + flipped·gatesFlipped + noRedLoss (if none lost to red);
// GDD §10.1 endless score = metres + 10·kills + 25·gate passes + 500·mini-boss kills, ×2 per 60 s with zero deaths.
export const SCORE = deepFreeze({
  kill: 10, peak: 15, survivor: 20, flipped: 200, noRedLoss: 500,
  endless: { metre: 1, kill: 10, gate: 25, miniBoss: 500, streakSeconds: 60, streakMult: 2,
             pressure: true },   // (new) round-3 QA LVL-17 (GDD §10.1): every endless score term × the chunk's pressure factor (surviving pressure pays)
  // r8 (D45): the Horde hold's score terms (LINE HELD, each boss stagger)
  hold: { lineHeld: 500, stagger: 100 },
  // 1.5.0 (chase §5): a clean escape (never caught), + per metre of gap when the doors shut
  chase: { clean: 500, perGapM: 20 },
});

// ==== LEVELS =================================================================================
// GDD §10 curve, §10.1 endless, §11 Level 1; ARCHITECTURE §6.16 / §6.17 / §8.6 / §8.7.
//
// LevelScript = { id, name, seed, length, roadSpeed, eBoss, expected:[{ at, e }], events:[Event] }
// Event = { at, type:'gates', layout, lanes:[Lane], guards?, hint? } | { at, type:'wave', pattern, units, spread?, x?, hp?, hpMult?, hint?, hintOnLoss? }
//       | { at, type:'crate', item, x } | { at, type:'coins', x, count? } | { at, type:'hint', id }
//       | { at, type:'runup', units, bursts, burstGap, pattern, hp? } | { at, type:'boss', id, archetype, hp, phases?, minionHp?, mini? }
// Lane  = { op:'+'|'-'|'x'|'/'|'item', value?, cap (REQUIRED for + x /), flipCap? (REQUIRED for −), step? (REQUIRED for x /), item?,
//           hintOnHit?, hintOnPass?:{ ifCountAtLeast?, id }, hintIfOtherBetter? }
// `at` = road distance (m) at which the object spawns at the horizon (z = WORLD.spawnZ).
//
// LEVEL_1 = GDD §11 transcribed verbatim ("the ad"). Caps: + cap = max(12, 4·base); − flipCap = base; x step = K_M.
// The crate hint has no field in the crate event shape, so it is carried by a `type:'hint'` row (QA LVL-24: 30 m after
// the crate spawns, so it is read before the crate passes); the boss hint fires from boss:fight (QA LVL-25).
const LEVEL_1 = {
  id: 1, name: 'The Ad', seed: 1001, length: 400, roadSpeed: 8, eBoss: 140,
  // The cautious E-trace (GDD §11): 5 → 25 → 44 → 42 → 66 → 64 → 139 → 133 → 133 (QA LVL-22: the last +25 caps at 75)
  expected: [{ at: 0, e: 5 }, { at: 70, e: 25 }, { at: 136, e: 44 }, { at: 160, e: 42 }, { at: 240, e: 66 }, { at: 262, e: 64 }, { at: 336, e: 139 }, { at: 362, e: 133 }, { at: 400, e: 133 }],
  events: [
    { at: 0, type: 'hint', id: 'steer' },                                                   // "DRAG TO STEER" (hidden once the player has steered)
    { at: 0, type: 'gates', layout: 'pair', lanes: [
        { op: '+', value: 5, cap: 20, hintOnHit: 'shoot', hintOnPass: { ifCountAtLeast: 15, id: 'more' } },   // L +5 → MAX +20 after 15 hits
        { op: '+', value: 2, cap: 6, hintOnHit: 'shoot', hintOnPass: { ifCountAtLeast: 15, id: 'more' } },    // R +2 (cap 6: QA LVL-22, the decoy no longer catches up)
      ] },
    { at: 28, type: 'wave', pattern: 'line', units: { walker: 6 }, hp: { walker: 27 }, hintOnLoss: 'bite' },   // wave A; contact ≈ 90 m = 11.3 s
    { at: 66, type: 'gates', layout: 'pair', lanes: [
        { op: 'x', value: 2, cap: 5, step: 80, hintOnPass: { id: 'x2' } },                 // L x2 (→ x3 after 80 hits; QA LVL-22: was 52 — a 20-soldier squad no longer reaches x4)
        { op: '+', value: 10, cap: 40, hintIfOtherBetter: 'tryx2' },                        // R +10
      ] },
    { at: 90, type: 'crate', item: 'weapon.shotgun', x: 2.0 },                               // shotgun crate on the right half
    { at: 110, type: 'wave', pattern: 'horde', units: { walker: 10, runner: 2 }, hp: { walker: 34, runner: 23 }, hpMult: 1.5, spread: 8 },   // wave B (hpMult: QA LVL-15, play leak was ≈ 0 %)
    { at: 133, type: 'hint', id: 'crate' },                                                 // "GRAB THE CRATE" — round-3 FTUE: inside the x2 pair's commit window (gate z −3 m, 16.6 s), so it can no longer lure a player off the ×2 lane; the crate is 27 m out, 3.4 s to steer (QA LVL-24: was at its spawn, then at 120 m while the x2 | +10 choice was still open)
    { at: 170, type: 'gates', layout: 'pair', hint: 'red', lanes: [
        { op: '-', value: 15, flipCap: 15 },                                                // L −15 (red; flips to +15 at 30 hits)
        { op: '+', value: 6, cap: 24 },                                                     // R +6
      ] },
    { at: 200, type: 'wave', pattern: 'line', units: { walker: 8 }, hp: { walker: 40 }, hpMult: 2 },   // wave C (hpMult: QA LVL-15)
    { at: 266, type: 'gates', layout: 'pair', lanes: [
        { op: 'x', value: 2, cap: 5, step: 86 },                                            // L x2 (→ x3 after 86 hits)
        { op: '+', value: 25, cap: 75 },                                                    // R +25 (cap 75: QA LVL-22 — the worst-lane route earned 3★ through +25 → +100)
      ] },
    { at: 300, type: 'runup', units: { walker: 18, runner: 4 }, hp: { walker: 45, runner: 30 }, hpMult: 1.5, bursts: 4, burstGap: 2, pattern: 'horde' },   // hpMult: QA LVL-15
    { at: 400, type: 'boss', id: 'boss.hulk', archetype: 'hulk', hp: 2800 },                // phases per BOSSES.archetypes.hulk; the 'boss' hint fires at boss:fight (QA LVL-25; r7: "YOUR SQUAD SHOOTS THE BOSS — …")
  ],
};

export const LEVELS = deepFreeze({
  count: 30,
  map: 70,                                // 1.9.0: the LEVELS screen shows the road up to here (the last place shipped); a release with new places raises it
  endlessUnlock: 10,                      // ENDLESS once highestUnlocked > 10 (i.e. L10 cleared)
  authored: { 1: LEVEL_1 },
  seedBase: 1000,                         // generated level seed = 1000 + L
  curve: {
    len: { base: 400, per: 50, cap: 1400 },            // Len(L) = min(1400, 400 + 50·(L−1))
    gatesPer: 100,                                     // G(L) = round(Len/100)
    wavesEqualGatesFrom: 10,                           // W = G − 1 below L10, G from L10
    pop: { base: 4, cap: 24 },                         // P(L) = min(24, 4 + L)
    eStart: { base: 5, per4: 1, cap: 10 },             // E_start(L) = min(10, 5 + floor((L−1)/4))
    s0Assumed: L => 5 + 2 * Math.floor(Math.min(L, 20) / 2),   // generator's assumed shop start squad
    eBoss: { base: 140, growth: 1.08, cap: 600, round: 5 },    // E_boss(L) = min(600, round5(140·1.08^(L−1)))
    runup: { base: 15, cap: 30, metres: 60, bursts: 4, burstGap: 2, pattern: 'horde',     // 15 + L zombies (cap 30), walkers + runners only
             spread: WAVE_PATTERNS.horde.box[1] },                                         // extra: run-up bursts spawn with `spread: 8` (ARCH §6.16)
    gateStartM: 60,                                    // first gate event at 60 m
    waveAfterGateM: 20,                                // wave 20 m past each gate's arrival
    pickupRange: [0.35, 0.85],                         // specials placed at 35–85 % of the length
    roadLerpRate: 3,                                   // roadSpeed = lerpExp(roadSpeed, target, 3, dt)
    // r8v2: the shop ranks owned at L1–L30 (rank 10 after; expectedRanksOf)
    expectedShop: [[0,0,0,0,0], [1,0,0,0,0], [1,0,1,0,0], [2,0,1,1,0], [2,0,1,1,0], [2,1,1,1,0], [3,1,1,1,0], [3,2,2,1,0], [3,2,2,2,2],
      [4,2,2,3,2], [4,2,3,3,2], [5,3,3,3,2], [5,3,4,3,2], [5,4,4,3,3], [5,4,5,3,4], [6,5,5,3,4], [6,5,5,6,4], [6,5,5,6,5],
      [6,5,5,7,6], [7,6,6,7,6], [7,6,6,8,6], [7,7,6,8,7], [8,7,7,8,7], [8,7,7,9,8], [8,8,8,9,8], [9,8,8,9,8], [9,8,8,10,8],
      [9,8,8,10,9], [9,9,8,10,9], [10,9,9,10,9]],
    post: { from: 30, eBossPer: 10, eBossCap: 900, speedFrom: 999, speedPer: 0, speedCap: 12, popPer: 0.15, popCap: 28, runupPer: 0.5, runupCap: 45, hpPerEPer: 0, cycleFrom: 21, cycleLen: 10,
      // r8v2: past L60 slowly: E_boss +5 / level to 1 300 (P9: bites are absolute, a bigger squad outlasted them hands-off), population +0.05 to 32, run-up +0.1 to 50
      late: { from: 60, eBossPer: 5, eBossCap: 1300, popPer: 0.05, popCap: 32, runupPer: 0.1, runupCap: 50 },
      // 1.9.0: levels past L30 with a boss of their own instead of the cycle's (bossIdOf reads this first; the cycle gives L66 the Queen of L65 again)
      bossAt: { 66: 'hulk' } },
    introAheadM: 60,                                   // QA LVL-12: a new type's solo introduction spawns 60 m before its first mixed wave (GDD §6.2)
    staleEventSkipM: 40,                               // QA LVL-11: script events more than 40 m behind the distance (a debug jump) are consumed unspawned, except runup / boss
    // (new) QA LVL-35 / round-1 LVL-12 (GDD §6.2): a solo introduction is searched within ±introSearchM of its target spawn;
    // failing that the mixed wave's contact moves later in steps of introShiftStepM (at most introShiftMaxM, never into
    // the next gate's armed window)
    introSearchM: 20, introShiftStepM: 5, introShiftMaxM: 25,
    // (new) QA LVL-21 (GDD §10): after assistAfterFails consecutive failures of the same level in a session, the next
    // attempt starts with + ceil(assistStartFrac·E_boss) soldiers (reset on a clear)
    assistAfterFails: 2, assistStartFrac: 0.08,   // round-3 QA LVL-21: 0.25 → 0.08 (the old assist handed a failing player 3★)
    // r8 (D30 / A1): a failed run joins it with ≥ max(minDecisions, minShare·events reached) counted gate decisions (one per
    // event: target travel ≥ minTravelM or a lane change while active; level.activity); the hold keys are the Horde's.
    // P1M (A1, D48): 1 m counts 99-100 % of decent / skilled failed runs (2 m: 74-81 %); minShare = half the decent p10 share
    assist: { minTravelM: 1, minDecisions: 3, minShare: 0.32, holdActions: 3, holdSurges: 2, windowS: 3 },
    // r8 (D28): a Horde run phase (levelgen.runCurve): lenBase + lenPerGate·(gates − 1) m, runup zombies, fixed-line defaults
    runPhase: { lenBase: 140, lenPerGate: 100, runup: 5,
      fixed: { lim: 0.8, win: 0.84, from: 4, repairFrom: 4 } },
    // (new) round-3 QA LVL-21 (GDD §10): the assist escalates for at most assistMaxSteps further failures and is announced with
    // assistHint(n) (hint:show id 'assist', every assisted attempt); RETRY after a failure plays a fresh layout: seed
    // seedBase + L + retrySeedStep·(consecutive failures)
    assistMaxSteps: 4, assistHint: n => `REINFORCEMENTS: +${n} SOLDIERS`, retrySeedStep: 100,
    // (new) round 7 (r7 balance:1, GDD §4.4): generated red lanes are sized on the design line E(z), so a squad below it met a
    // −A as large as itself (L9 retry seed 1109: ÷2 | −130 at C 117). At spawn (campaign, generated levels; L1 is authored) every
    // '−' lane shows at most `multi` (pair / triple) or `single` of the live count, on the design grid (util.roundDesign), never
    // below GATE_RULES.generation.minValue (level._capRedLanes). keepFlipCap: the capped lane still flips up to its authored
    // value (shooting a red gate blue keeps its full payoff — the lead's amendment); false = flipCap clamped to the cap (r7 v14)
    redCap: { multi: 0.75, single: 0.5, keepFlipCap: true, scope: 'single' },   // r8: single-gate events only
    traceTolerance: 0.15,                              // extra: the cautious E-trace must end within ±15 % of E_boss (ARCH §6.17)
    // (round 5, from levelgen's former DATA-MISSING literals) the weak (0.3·H) line must reach the boss with ≥ cautiousFloor·E_boss
    // (validator warning) and with ≥ weakLineFail·E_boss (error, QA LVL-27); the crate hint row trails its crate's spawn by
    // crateHintAfterM (QA LVL-24); one coin line per coinLineEveryGates gate events (GDD §9.1)
    cautiousFloor: 0.2, weakLineFail: 0.02, crateHintAfterM: 30, coinLineEveryGates: 2,
    // round 7 (r7, teaching:0 F / teaching:1): the first wave of these generated levels carries hintOnLoss 'bite', so the
    // bite lesson is taught even when L1's wave A took no bite (levelgen adds only the field: no draw, no layout change)
    biteHintLevels: [2, 3],
    pickupClearM: 15,                                  // extra: crates keep this distance (arrival) from gate arrivals and wave contacts
    // extra (levelgen generator knobs): bounded re-roll attempts, pattern re-rolls per gate before the variant sweep,
    // accepted gain band [target / lo, target · hi] by gates left (≥ 5 early, 3–4 mid, 2 near, 1 last), survival floor
    // (E + surviveMult · bites before the next gate) / E, grid steps of a pattern's uniform draw when tuned
    generator: {
      attempts: 24, specTries: 8,
      gainBand: { early: [1.2, 1.45], mid: [1.15, 1.25], near: [1.1, 1.1], last: [1.05, 1.05] },
      surviveMult: 2, uSteps: 20,
      weakAttempts: 32,                // round 5: attempt budget while the best attempt's weak line is still under cautiousFloor
      shrinkSteps: 40,                 // r8 (D31): the most grid steps shrinkGreedy takes
    },
  },
  endless: {
    chunk: 300,                                        // m per chunk, difficulty index D = 1, 2, 3 …
    bandMaxLevel: 45,                                  // r8v2: endless reads LEAK_BANDS at most at L45 (its 1.3.0 band)
    speed: { base: 9, per: 0.15, cap: 12 },            // min(12, 9 + 0.15·D)
    e: { base: 150, growth: 1.06, cap: 600 },          // E(z) = min(600, 150·1.06^D)
    gates: [3, 2], gatesSwitch: 4,                     // 3 gate events per chunk while D ≤ 4, then 2
    waves: { base: 2, per4: 1, cap: 3, extraFromD: 12, extraEveryD: 8, extraCap: 2,                 // min(3, 2 + floor(D/4)) (round-3 QA LVL-17: cap 3 — the pressure grows the horde) + one more wave per extraEveryD chunks from extraFromD (≤ extraCap more)   // (round 5d, lead: config T3 — the ramp lives in numbers, see hpCapSeconds)
             maxPerChunk: 6, minSpacingM: 30 },       // (new) round 5d (pool-safe ramp, docs/build/r5d-endless.md): a wave carries at most a pool share of every type (wavePoolShare below: 65 zombies), so once pop exceeds that, the population a chunk owes (pop × its wave count) spreads over more, smaller waves — at most maxPerChunk per chunk, never closer than minSpacingM between contacts inside the chunk's wave window (the mini-boss chunk's 40-m window and the chunk after it keep their counts); without the keys the counts stay and the excess is dropped
    pop: { base: 8, per: 4, cap: 32 },                // min(32, 8 + 4·D) before the pressure (round-3 QA LVL-17: the ramp past D3 is the pressure)   // (round 5d, lead: config T3 — the ramp lives in numbers, see hpCapSeconds)
    heavyPerD: 0,                                      // QA LVL-17: brute / spitter wave share × (1 + heavyPerD·D) (round 3: 0 — the pressure is the ramp)
    miniBossEvery: 5, miniBossHpPerE: 30,              // every 5th chunk; HP = 30·E × count / shop scale × pressure (QA LVL-17); no slow-down / letterbox
    // C < low at a chunk boundary → its first gate event is a guaranteed + pair with base max(lowBase, lowFrac·E), no red
    // (round-3 QA LVL-17: the rubber band only helps on the low side — the ÷2 | ÷2 pull-back above 2·E is gone);
    // highMult·E = the ceiling the + lanes never carry the squad past (keep rule below)
    rubber: { low: 10, lowBase: 8, lowFrac: 0.3, highMult: 2 },
    crates: 1, coinLines: 1,                           // extra: specials (crates) and coin lines per endless chunk (levelgen)
    layoutWeights: { early: { pair: 75, single: 25, triple: 0 }, mid: { pair: 70, single: 15, triple: 15 } },   // r8 (D22): endless's gate layouts, the 1.3.0 weights (the campaign's moved with F12)
    // r8: endless's specials in unlock order — the 1.3.0 PICKUP_SCHEDULE (the campaign's moved with the teaching ladder, D22)
    pickups: ['weapon.shotgun', 'gear.armor', 'weapon.minigun', 'gear.magnet', 'troop.sniper', 'troop.medic', 'gear.chip',
      'troop.flamer', 'weapon.rocket', 'troop.drone', 'gear.booster', 'troop.apc', 'weapon.railgun', 'weapon.laser'],
    wavePoolShare: 4,                                  // extra (QA LVL-17 / round 5d): a wave carries ≤ 1/4 of every type's pool — four waves share the road; round 5d: a type's excess moves into the other types' headroom under the same shares (levelgen.capWaveToPoolShare)
    // (new) round 5d (pool-safe by construction, docs/build/r5d-endless.md): the pool slots per type every endless wave and gate guard
    // leaves free — the rotation's minion union (BOSSES.minionBurst.count walkers, the Hulk's 6 runners / 2 brutes, the Queen's 10
    // crawlers), so the mini-boss's own spawns always fit. levelgen.generateChunk fits every chunk's waves so that, in the validator's
    // pool model (a zombie lives from its spawn to its contact; the chunk's waves and guards), each type stays within pool − poolReserve
    // at every moment (the walker pool overflowed at chunk 20: four waves piled on the mini-boss chunk + 6 guards = 126 of 120);
    // level._clampEndlessUnits is the live backstop (units ≤ pool − alive − reserve at spawn, trims counted in ctx.debug.dropped['level.waveClamp'])
    poolReserve: { walker: 6, runner: 6, crawler: 10, brute: 2, spitter: 2 },   // spitter: no minion of the rotation — 2 slots for bodies still toppling (ZOMBIES.common.death.free holds a slot 1.4 s after the kill; measured: 17 refused spitter spawns in 12 rank-10 runs at 0)
    bufferM: 70,                                       // extra: append the next chunk when distance ≥ chunkEnd − 70 (ARCH §6.16)
    // QA LVL-17: the leak target rises bandPerD per chunk above the equivalent level's band midpoint, ≤ bandMax (round 3: 0 —
    // the pressure is the ramp)
    bandPerD: 0, bandMax: 0.45,
    // QA LVL-17: a squad above E meets min(crowdMax, √(C / E))× the wave population (round 3: 1 = off — waves follow the
    // pressure, not the squad: a squad that stays big is rewarded)
    crowdMax: 1,
    // QA LVL-17: while the worst-case count ahead exceeds keepMult·E, gate events lose their × lanes and every + lane is
    // capped at min(plusCapFrac·E, highMult·E − the worst case before it)
    keepMult: 2, plusCapFrac: 0.5,
    // (new) round-3 QA LVL-17 (GDD §10.1): endless MUST end. From chunk fromD a compounding pressure p = (1 + perD)^(D − fromD)
    // multiplies wave HP (p^hpShare — moot above the round-5d HP cap below), the mini-boss's attack kills, and divides the most a
    // gate may add (p^gainShare); the score is × p (SCORE.endless.pressure). Round 5d: the population part (p^popShare, each
    // type ≤ a quarter of its pool) is baked into the chunk by levelgen.endlessParams(D).pop — the validator counts the real
    // pools and the level no longer multiplies the units at spawn — and it is the ramp that ends a run (hpCapSeconds below)
    pressure: { fromD: 4, perD: 0.07, hpShare: 1, popShare: 1, gainShare: 1 },
    // (new) round-3 QA LVL-17: waves are designed for a squad of designMult·E(D) (the leak model's capacity × the troops and
    // specials an endless run piles up; ramped in from ×1 at D1 to ×designMult at designRampD), solved at E(D) only
    // ((C / E)^liveExp above E: 0 = a big squad is not chased) and without the campaign's shop compensation (profileExp: the
    // shop's fire rate × damage is what carries a strong player deeper)
    designMult: 9, designRampD: 3, liveExp: 0, profileExp: 0,
    // (new) round-3 QA LVL-17: gate values stop growing past the E cap — gates are sized from E(min(D, gateEMaxD)) and no lane
    // may add more than gainCapFrac·E(gateEMaxD) / p^gainShare (every lane of an event scaled by the same factor, × lanes
    // as the + lane worth their scaled gain, so the better lane stays the better one)
    gateEMaxD: 4, gainCapFrac: 0.35,
    miniMinions: { hpMult: 1, pressureShare: 0, profileExp: 0.5 }, miniBossLeadM: 100, miniBossTailM: 100, miniBossWaveCut: 1, miniBossHpShare: 0, miniBossKillsShare: 1,
    // (new) round-5c (lead): endless mini-boss fights are set pieces, not walls — their minions are soak (the calibrated
    // solve at E(D) without the chunk pressure, profileExp 0.5 vs the shop), the boss's chunk gives up one wave and its waves
    // stay 100 m clear of the fight (lead/tail), the boss HP ignores the pressure (hpShare 0) while its attack kills keep it
    // (killsShare 1). Measured (E:/.../r5c/endless/runs/D-*): strong rank 3 median death chunk 9–10.5, first mini-boss
    // killed 36/36, mini-boss deaths 1/12 per set (was 7/12), passive rank 0 chunk 3.5–5, nobody past chunk 25.
    // (new) round-5d (lead decision, GDD §10.1 / §6.3; docs/build/r5d-endless.md): endless death comes from GROWING NUMBERS,
    // never from a single unkillable zombie. After the wave solve × every multiplier each type's HP is clamped to
    // hpCapSeconds[type] × the on-curve squad's design DPS (E(D) · FIRE.rateBase · FIRE.dmgBase · FIRE.accuracy · p^profileExp,
    // p = the shop's fire rate × damage, levelgen.endlessHpCap) — waves and gate guards (level._capEndlessHp); the mini-boss's
    // own minions (miniMinions) sit far below it. A zombie in contact dies within a few seconds of focused fire, a brute in
    // ≤ 3 s (it was 7.7k HP at chunk 5 and a 143-squad fed it the whole fight). The chunk pressure rides on the population
    // (pressure.popShare, pop, waves above) instead.
    hpCapSeconds: { walker: 0.5, runner: 0.4, crawler: 0.35, brute: 3.0, spitter: 1.2 },
    // (new) round-5d: the road's events hold during a mini-boss fight — from boss:spawn to boss:dead the runner fires no gates /
    // wave / crate / coins event (the script cursor waits; chunk, district and score bookkeeping go on, the boss's own minions
    // spawn); at the kill every event still ahead, and every chunk generated after it, slides by one shift so the first held
    // event spawns releaseM after the kill (level._releaseHold); zombies already on the road stay. A 35-s fight used to let the
    // next chunk's ÷3 | −140 gate and 25–48-zombie waves arrive mid-fight (the lead's r3 probe, 169–184 s).
    miniBossHold: { releaseM: 60 },
  },
});

/** r8: the level whose boss (rotation entry, milestone) campaign level L uses — L ≤ 30 itself, then L21–L30 repeating. */
export function bossCycleLevel(L) {
  const p = LEVELS.curve.post;
  const n = Math.max(1, Math.floor(Number.isFinite(L) ? L : 1));
  if (!p || n <= p.from) return n;
  return p.cycleFrom + ((n - p.cycleFrom) % p.cycleLen);
}

/** r8v2: campaign boss of level L — L ≤ 30 the rotation; past L30 a finale cycles the six finale bosses, the rest loop L21–L29 (1.9.0: post.bossAt before both). */
export function isFinale(L) { const n = Math.max(1, Math.floor(Number.isFinite(L) ? L : 1)); return n % 5 === 0; }
export function bossIdOf(L) {
  const n = Math.max(1, Math.floor(Number.isFinite(L) ? L : 1));
  const p = LEVELS.curve.post;
  if (p && p.bossAt[n]) return p.bossAt[n];
  if (!p || n <= p.from) return BOSSES.rotation[Math.min(n, BOSSES.rotation.length) - 1];
  if (n % 5 === 0) return BOSSES.rotation[5 * (((n / 5) - 1) % 6 + 1) - 1];
  return BOSSES.rotation[bossCycleLevel(n) - 1];
}
/** r8v2: the shop ranks [squad, fireRate, damage, coinMult, bossDamage] a player owns at level L (LEVELS.curve.expectedShop, then 10). */
export function expectedRanksOf(L) {
  const t = LEVELS.curve.expectedShop;
  const n = Math.max(1, Math.floor(Number.isFinite(L) ? L : 1));
  if (!t || n > t.length) return [10, 10, 10, 10, 10];
  return t[n - 1];
}

/**
 * Round 7 (r7, explain:0, the title caption's ★★★ threshold): E_boss of campaign level L before its script exists — the
 * authored level's own value, else levelgen.curve(L).eBoss written out (data.js imports nothing; validated on L1–300).
 */
export function eBossOf(L) {
  const n = Math.max(1, Math.floor(Number.isFinite(L) ? L : 1));
  const a = LEVELS.authored[n];
  if (a && a.eBoss > 0) return a.eBoss;
  const c = LEVELS.curve, e = c.eBoss;
  const e0 = Math.min(e.cap, Math.round(e.base * Math.pow(e.growth, Math.min(n, c.post ? c.post.from : n) - 1) / e.round) * e.round);
  if (!(c.post && n > c.post.from)) return e0;
  return Math.min(c.post.eBossCap, e0 + c.post.eBossPer * (n - c.post.from)) + lateRise(n, 'eBoss');
}
/** r8v2: the extra enrage seconds of `archetype` at r = C / E_boss (valve.campaign extraByArchetype, extraFrom → extraFull). */
export function enrageExtra(vc, archetype, r) {
  const ex = vc && vc.extraByArchetype ? (vc.extraByArchetype[archetype] || 0) : 0;
  if (!(ex > 0)) return 0;
  const a = vc.extraFrom >= 0 ? vc.extraFrom : 0.8, b = vc.extraFull > a ? vc.extraFull : 1;
  return ex * Math.min(1, Math.max(0, (r - a) / (b - a)));
}
/** r8v2: the boss under-curve floor's seconds at level L (BOSSES.ttkBand.under t, +tPer per level past tFrom, capped at tCap; r8: tAt). */
export function bossUnderT(L) {
  const uf = BOSSES.ttkBand && BOSSES.ttkBand.under;
  if (!uf || !(uf.t > 0) || L < (uf.fromLevel | 0)) return 0;   // off before under.fromLevel (L3; P9, A17 / A18)
  if (uf.tAt && uf.tAt[L] > 0) return uf.tAt[L];
  if (!(uf.tPer > 0) || !(L > uf.tFrom)) return uf.t;
  return Math.min(uf.tCap > uf.t ? uf.tCap : uf.t, uf.t + uf.tPer * (L - uf.tFrom));
}
/** r8v2: the post-L60 addition to a curve quantity ('eBoss' | 'pop' | 'runup'): min(lateCap − cap, per·(L − late.from)), 0 before. */
export function lateRise(L, key) {
  const p = LEVELS.curve.post, lt = p && p.late;
  if (!lt || !(L > lt.from)) return 0;
  const per = lt[key + 'Per'], cap = lt[key + 'Cap'], cap0 = p[key + 'Cap'];
  if (!(per > 0) || !(cap > cap0)) return 0;
  return Math.min(cap - cap0, per * (L - lt.from));
}

// ==== QUALITY_TIERS ==========================================================================
// GDD §16; ARCHITECTURE §6.2 (detectTier, auto-scaler) / §8.8 / §9.3–§9.5.
// Every pool is allocated at the High capacity; the live tier only sets the active caps (ARCH §14 rule 3).
// 1.7.2: vmax = the DETAILED soldiers (what the camera dolly and the label height read), drawn = all soldiers drawn: the places beyond vmax
// get the light model (models.js lightSoldierParts), so on every tier each place of the formation is filled.
export const QUALITY_TIERS = deepFreeze({
  order: ['low', 'med', 'high'],
  pixelCap: 1.0e6,                        // render-target pixel cap (lowers DPR first, never below 1.0)
  high: { dpr: 2.0, shadowMap: 2048, shadows: true,  shadowType: 'pcf',     bloom: 'half',    msaa: 4, msaaIOS: 2, vmax: 200, drawn: 300, particles: 1024, tracers: 256, propDensity: 1.0, dust: 300, smoke: true,  fogFar: 100, hpBars: 'all',     blur: true,  shadowCasters: 400, anisotropy: 8 },
  med:  { dpr: 1.5, shadowMap: 1024, shadows: true,  shadowType: 'pcf',     bloom: 'quarter', msaa: 0, msaaIOS: 0, vmax: 120, drawn: 300, particles: 512,  tracers: 128, propDensity: 0.7, dust: 150, smoke: true,  fogFar: 100, hpBars: 'all',     blur: false, shadowCasters: 150, anisotropy: 4,
          bloomMips: 3 },   // extra (round-2 QA VIS-13): Medium blurs 3 bloom mips (High / absent = UnrealBloomPass's 5; same programs)
  low:  { dpr: 1.0, shadowMap: 0,    shadows: false, shadowType: 'none',    bloom: 'off',     msaa: 0, msaaIOS: 0, vmax: 60,  drawn: 300, particles: 256,  tracers: 64,  propDensity: 0.4, dust: 0,   smoke: false, fogFar: 90,  hpBars: 'damaged', blur: false, shadowCasters: 0,   anisotropy: 1 },
  // bloom: 'half' = UnrealBloomPass at rt (mip 0 = rt/2), 'quarter' = at rt/2 (mip 0 = rt/4); mips: 5, or tier.bloomMips (Medium 3, VIS-13)
  // shadowType: PCF on High too (VIS-1; render scales the PCF radius with shadowMap), so High ⇄ Medium never changes a shader program
  heuristics: [
    // round 7 (r7, perf-render:2): software rasterisers (no GPU: SwiftShader / ANGLE Vulkan, Mesa llvmpipe / softpipe /
    // lavapipe, Windows WARP 'Microsoft Basic Render Driver', OSMesa) start on Low with a Low auto ceiling; render.init
    // also treats a context that fails `failIfMajorPerformanceCaveat` as software, and on software turns canvas AA off
    // and starts the render scale at renderScale.softwareStart (first match wins, so this rule comes first)
    { re: /SwiftShader|llvmpipe|softpipe|lavapipe|Software Rasterizer|Basic Render Driver|Mesa OffScreen|OSMesa/i, tier: 'low', maxAuto: 'low', software: true },
    { re: /Apple (A1[4-9]|A2|M[1-9])/i, tier: 'high' },
    { re: /Apple GPU/i, tier: 'med', maxAuto: 'high' },                       // iOS ≥ 17 reports 'Apple GPU' for every device (A12 included)
    { re: /Adreno \(TM\) 7|Mali-G7|Mali-G8|Immortalis/i, tier: 'high' },
    { re: /NVIDIA|Radeon|GeForce|Arc\(TM\)|Apple M/i, tier: 'high' },
    { re: /Intel.*(Iris|UHD|HD Graphics)/i, tier: 'med', maxAuto: 'high' },
    { re: /Adreno \(TM\) 6|Mali-G5/i, tier: 'med' },
  ],
  fallbackTier: 'med',                    // no GPU string at all
  unknownGpuTier: 'low',                  // a string that matches nothing
  unknownMaxAuto: 'med',                  // … may auto-raise up to Medium
  lowMemoryGB: 3,                         // deviceMemory ≤ 3 GB caps the start at Low
  scaler: { window: 60, dropFactor: 1.4, dropAfter: 3, raiseFactor: 1.05, raiseJsMs: 7.5, raiseAfter: 10, hysteresis: 15, freezeLevelStart: 2, refreshSamples: 90, refreshSnap: [8.33, 11.1, 16.67],
            hitchIgnoreMs: 250,     // extra: rAF gaps above this (tab switch, GC, debugger) are excluded from the scaler means and the refresh measurement
            // CORE-6: the scaler's frame target is max(measured refresh, targetMinMs) — Medium is the 60 fps contract, so a
            // 90/120 Hz panel never demotes a tier that holds 60 fps (drop > dropFactor·target, raise ≤ raiseFactor·target)
            targetMinMs: 16.67,
            // CORE-6: refresh = median of draw-free rAF intervals (boot screen, pause, after visibility/resize), never title frames;
            // adopted only with ≥ refreshMinSamples samples (else the previous value stays); a probe gives up after refreshProbeMs
            refreshMinSamples: 60, refreshProbeMs: 5000,
            // CORE-6: an auto raise back to a tier the scaler already dropped from n times needs raiseAfter · raiseBackoff^n s
            // (no 15 s low ⇄ med flapping when Low holds 60 fps but Medium does not)
            raiseBackoff: 2,
            // round 7 (r7, perf-render:3): the window is the last windowSec of frames (at least windowMin, at most
            // `window`), so a 5 fps device decides in seconds, not after 60 frames; an interval counts unless it is a hitch
            // longer than max(hitchIgnoreMs, min(hitchMaxMs, hitchFactor · the sustained frame time)) — a 4 fps device
            // is no longer "all hitches"; a tier DROP while the mean interval exceeds emergencyFactor · target (under
            // 20 fps at a 60 Hz target) waits emergencyHysteresis s instead of hysteresis
            windowSec: 1, windowMin: 8, hitchFactor: 3, hitchMaxMs: 1000, emergencyFactor: 3, emergencyHysteresis: 4 },
  // round 7 (r7, perf-render:1): render-scale rungs below the lowest tier — Auto on software GL only (a manual tier, and
  // every hardware GPU, renders at 1). The backing store is CSS size × tier DPR × scale (never under minBackingPx tall); the
  // browser upscales it like page zoom, the DOM HUD stays crisp. Software GL starts at softwareStart. On the lowest tier the
  // scaler drops one rung after dropAfter s of the tier "slow" rule, and raises one after raiseAfter s (× raiseBackoff^n,
  // n = drops from that rung this session) while the interval predicted at the next rung (mean × (next / cur)², fill-bound:
  // a CPU rasteriser always is) stays ≤ raiseMargin × the drop line, or the frame target is held (vsync hides the headroom,
  // so it probes upward); hysteresis s between rung changes; tiers move only at scale 1.
  // r7 final fix (lead decision 1): rounds 0–3 also ran the rungs on hardware GPUs, behind a gain check (gainMin, gainBusy,
  // gainRechecks, gainRetryAfter, gainRetryGrowth, gainHitch — removed): a CPU-bound hardware GPU gains nothing from fewer
  // pixels, yet sank to 0.5 for whole sessions at unchanged fps, and after a transient load the four-rung climb back kept
  // the tiers at Low ≈ 50 s longer than 1.2.2 (perf verifier, cpusession / recover runs)
  renderScale: { ladder: [1, 0.85, 0.7, 0.6, 0.5], softwareStart: 0.7, dropAfter: 2, raiseAfter: 5, hysteresis: 3, raiseMargin: 0.85, minBackingPx: 300 },
  // 1.7.2: how many soldiers a weak device draws (ctx.quality.squadFill). Auto on a hardware GPU at Low: one rung down after dropAfter s of the
  // tier "slow" rule with the rung full, one up after raiseAfter s (× raiseBackoff^n, n = drops from that rung this session) at the frame
  // target, hysteresis s between two such steps. A step down has to pay, and so has the tier drop to Low: if the mean interval is not minGain
  // shorter judgeAfter s later, everybody comes back and no step follows until the tier changes. (A browser that caps the page at 30 fps to
  // save power keeps it "slow" for good, however few soldiers there are.) The fill runs beside the tier ladder and touches none of its
  // clocks, so it never delays a tier raise (the lesson of renderScale above). A manual tier, Medium and High: the first rung.
  // Software GL: 0, i.e. the tier's vmax alone (its frame time is all fill).
  squadFill: { ladder: [300, 160, 60], dropAfter: 3, raiseAfter: 6, hysteresis: 4, judgeAfter: 2, minGain: 0.1 },
  pauseFps: 30,                           // paused redraw rate on High (33 ms gate); r7 (perf-render:9): not on software / below 15 fps
  // round 7 (r7, flow-coins:1): on a slow device (software GL, or a sustained frame time above menuLiteFrameMs when the
  // menu opens) the results / shop / levels screens stop redrawing the 3D scene menuSettleMs (real time; r7 fix: was the
  // theatre clock) after they open and then draw only on render.dirty, one frame after the request — the scene sits under a
  // 72–94 % scrim, and each full redraw cost the clicks 1–6 s there. Fast devices and the title keep drawing every frame.
  // r7 fix: a device whose sustained frame exceeds menuSettleMaxFrameMs (≤ 4 fps: High on software GL draws ≈ 550 ms) skips
  // the settle — its few frames showed no motion and held the results' "+0", count-up and clicks for 3.3 s
  menuLiteFrameMs: 40, menuSettleMs: 1000, menuSettleMaxFrameMs: 250,
  // round 7 (r7, flow-coins:4): a lost WebGL context that is not restored after this much VISIBLE time shows the fatal
  // box (STRINGS.errors.gpuGone, RELOAD) instead of leaving the 'Reloading graphics…' overlay as a dead end
  restoreGiveUpMs: 12000,
  // extra (round 7, r7): engine diagnostics ring buffer behind window.__gateRushDiag() (ARCH §13): entries kept, a frame
  // gap that is logged (ms, page visible throughout), the watchdog interval and the rAF silence it reports (ms), the delay
  // after a state change at which the visible screens are read (ms), and the lines shown in the ?debug=1 overlay
  diag: { entries: 64, gapMs: 1000, watchdogMs: 1000, stallMs: 2000, screenDelayMs: 300, overlayLines: 4 },
  budget: { jsMs: 7.5, mainCalls: 50, shadowCalls: 20, postCalls: 14 },   // extra: debug overlay red flags (ARCH §6.2 / D22)
});

// ==== RENDER =================================================================================
// GDD §15 lighting/grade/bloom, §7 camera theatre, §14 letterbox; ARCHITECTURE §6.3 / §8.9 / §9.
// Every literal render.js would otherwise hold. `env`, `textures`, `atlas`, `icons` are extras lifted
// from ARCH §6.3 / §9.1 / §9.6 so render/models/fx/ui share one source.
export const RENDER = deepFreeze({
  sun: { color: 0xFFD2A0, intensity: 3.0, offset: [8, 12, -14], frustum: { l: -14, r: 14, t: 40, b: -12, near: 1, far: 60 }, bias: -0.0005, normalBias: 0.02, shadowRadiusPcf: 1 },
  hemi: { sky: 0x7FB0E0, ground: 0x5A4634, intensity: 0.9 },
  exposure: 1.05,                         // ACESFilmic exposure
  bloom: { strength: 0.6, radius: 0.4, threshold: 0.85, deathPeak: 1.6, deathTime: 1.5,     // boss death: 0.6 → 1.6 → 0.6 over 1.5 s
           deathRise: 0.3,                                                                    // extra: fraction of deathTime spent rising to the peak
           boss: 0.65, bossNear: 0.45, shareRate: 0.9 },                                      // 1.8.0: the share of the strength (and of his death's pulse) a sculpted boss leaves, … up close in his entrance; its speed (1/s)
  pointLights: { distance: 16, decay: 1.5 },   // extra: default range (m) / decay of the boss-core and laser PointLights (boss / weapons override theirs)
  grade: { shadowTint: 0x1E6C7A, shadowMix: 0.08, shadowLuma: 0.3, highlightTint: 0xFFB070, highlightMix: 0.10, highlightLuma: 0.7, saturation: 1.12, vignette: { strength: 0.35, a: 0.5, b: 1.4 } },
  fogColor: 0xD8744A, skyFogMix: 0.15,    // sky dome bottom 15 % mixed to the fog colour
  idleCameraDrop: 0.15,                   // title camera 15 % lower
  // extra (round-2 QA VIS-15): title-screen light while the idle camera is on (eased with it, restored at level:start):
  // hemisphere fill intensity, and the sun swung this far about +Y (deg) from RENDER.sun.offset toward the camera side,
  // so the marching squad's backs (the title camera looks over them) are lit instead of black silhouettes
  title: { hemi: 1.8, sunAzimuthDeg: 175 },
  // 1.4.0 (horde DESIGN 2): render.setRig camera rigs — portrait keeps the preset's horizontal FOV and, with wallFrac, derives
  // the look height so the ground at z wallZ (the barricade's centre line) sits at wallFrac of the height on every aspect;
  // landscape hFovDeg (vertical clamped to fovClamp); fog far × params.fogFar / WORLD.fog.far; tween s. Sections (2 m) are
  // 77 px at 320×568, 95 at 390×844, 58 at 585×340 (HOLD SCREEN: wall 69-73 %, sections ≥ 76 / 57 px)
  rigs: {
    hold: { portrait: { pos: [0, 10.8, 10.3], look: [0, 0, -11], wallZ: -3.5, wallFrac: 0.715 },
            // 1.8.0 boss: once he has come it stands `up` and `back` and looks `look` m higher (tween s), his face clear of his bar. fade: the
            // share of the shadow box, at its far end, over which shadows fade out: the road stands still, and a cut-off tip lay there for good
            landscape: { pos: [0, 9.7, 15.9], look: [0, 0, -12], hFovDeg: 50, fovClamp: [30, 50], boss: { up: 0.4, back: 1.6, look: 1.1, tween: 4 }, fade: 0.1 },
            fog: { near: 58, far: 100 }, tween: 1.5 },
    // 1.5.0 (chase §1.1): pulled back so the squad's front row (z 0) sits at 50 % of the height and the horde runs in the lower band;
    // follow: x × the followed squad x (pos, look)
    chase: { portrait: { pos: [0, 16, 28], look: [0, 0, -14], wallZ: 0, wallFrac: 0.5, follow: [0.3, 0.5] },
             landscape: { pos: [0, 14, 26], look: [0, 0, -4], hFovDeg: 50, fovClamp: [30, 50], follow: [0.3, 0.5] },
             fog: { near: 48, far: 118 }, tween: 1.2 },
    // the doors: raised, looking back at the gatehouse and the pile-up (the road carries the doors ≈ 10 m on while it stops)
    chaseEnd: { portrait: { pos: [0, 20, 38], look: [0, 0, -6], wallZ: 12, wallFrac: 0.6, follow: [0.3, 0.5] },
                landscape: { pos: [0, 18, 36], look: [0, 0, 4], hFovDeg: 50, fovClamp: [30, 50], follow: [0.3, 0.5] }, fog: { near: 48, far: 118 }, tween: 1.0 },
  },
  gateFrameEmissive: 1.6, lowTierEmissiveBoost: 0.3,
  letterboxPct: 8,                        // boss intro bars
  shotShadowZ: -16,                       // 1.8.0: while the entrance's own camera (render.shot) is out, the shadow box sits this far up the road (m)
  gameOver: { dropM: 1.0, orbitDeg: 10, seconds: 1.2 },   // J18
  blobShadow: { radius: 0.35, opacity: 0.35, capacity: 567, slots: { squad: 0, zombies: 300, troops: 560, boss: 565 },     // Low tier only
                y: 0.012 },   // extra: disc height above the road (m) against z-fighting
  road: { textureM: [8, 15], repeat: [1, 2] },             // the road texture covers 8 × 15 m; segment = 30 m → repeat.y 2
  env: {
    skyRadius: 150, skySegments: [24, 12], groundSize: [200, 400], roadSegmentDivisions: 6,
    curbs: 12,
    props: { barricade: 48, sandbags: 32, car: 24, building: 32, tree: 40, rubble: 48, lamppost: 24, smoke: 12 },   // InstancedMesh capacities (ARCH §9.1)
    propSeedMult: 1000,                   // prop placement rng = mulberry32(levelSeed·1000 + segmentIndex)
    dust: { count: 300, box: [12, 6, 40], speed: 0.4, size: 0.06 },   // dust motes (High 300 / Med 150 / Low 0 via params.dust)
    // extra (environment.js dressing): roadside placement bands (|x| m from the road centre line), presence chances and
    // scale ranges for the seeded props; count per segment = floor(props[kind] / WORLD.roadSegments) · density · U(densityFloor,
    // densityFloor + densitySpread)
    layout: {
      curb: { w: 0.3, h: 0.19, block: 2.0, gap: 0.05, shade: 0.8 },     // curb blocks 2 m long, alternating shade
      lamp: { x: 4.75, pitch: 15, offset: 1.0, present: 0.55, broken: 0.16, dark: 0.12, tilt: [0.1, 0.28], scale: [0.95, 1.08] },
      barricade: { x: [4.95, 6.3], chain: 1.95, maxChain: 3, diagonal: 0.25, toppled: 0.12, beaconOn: 0.55, jitter: 0.35 },
      sandbags: { x: [5.4, 7.6], scale: [0.85, 1.2] },
      car: { x: [6.7, 9.8], cross: 0.2, flipped: 0.12, onSide: 0.08, burnt: 0.22, yawJitter: 0.9, dark: [0.72, 1.0] },
      building: { front: [10.5, 13.5], storeys: [2, 5], width: [0.85, 1.3], depth: [0.8, 1.2], present: 0.45, slotJitter: 3,
                  farX: [24, 36], farStoreys: [5, 9], farWidth: [1.2, 1.8], farPresent: 0.2, tint: 0.08 },
      tree: { x: [8.5, 15], scale: [0.8, 1.45], lean: 0.18 },
      rubble: { x: [5.0, 13.5], scale: [0.6, 1.5], squash: [0.6, 1.15] },
      smoke: { x: [9, 24], w: [5.5, 9.5], h: [16, 28], chance: 0.4 },
      densityFloor: 0.6, densitySpread: 0.7,
      tintJitter: 0.1,                                                   // ±10 % per-instance brightness
    },
    // extra: shader ground beyond the road — dry grass tufts, shoulder gravel band |x| from → to, drainage ditch line,
    // pattern period along z (seamless scroll wrap, m), plane height (below the road: no z-fight at 100 m)
    ground: { grass: 0x6B6440, shoulder: [5.0, 7.2], ditchX: 7.6, periodM: 512, y: -0.03 },
    // extra: sky dome look beyond the GDD §15 stops — sun halo lobes and HDR disc boost, horizon warmth toward the sun and
    // darkening away from it, cirrus opacity and drift (dome units/s), distant skyline haze mix / darkening / columns per
    // radian / lit-window factor
    sky: { haloWide: 0.18, haloTight: 0.45, discBoost: 3.0, horizonWarm: 0.45, awayDarken: 0.86, cirrus: 0.4, cirrusDrift: [0.006, 0.002],
           skylineMix: 0.3, skylineDark: 0.9, skylineCols: 42, skylineLit: 0.7 },
    // extra: smoke-column shader — rise speed (+ variation), wind lean, alpha, ember glow (× PALETTE.fx.flame) and flicker rate,
    // sunset light bounce on the high plume
    smokeColumn: { rise: 0.03, riseVar: 0.02, wind: [-0.04, 0.012], alpha: 0.9, ember: 2.6, emberFlicker: 7.0, glowBounce: 0.12 },
    // extra: emissive props — lamp lens radiance (× PALETTE.props.windowLit), barricade beacon radiance (× PALETTE.ui.primary),
    // blink rate (rad/s) and smoothstep window of the blink
    lights: { lampEmissive: 2.4, beaconEmissive: 2.2, blinkRate: 4.2, blinkDuty: [-0.2, 0.4] },
    darkBuildingFraction: 0.25,      // extra: share of buildings with no lit windows
    buildingBounce: 0.45,            // extra: warm fog-coloured fill on facades (× fog colour, linear) so backlit facades never go black
    // extra (round-2 QA VIS-23, was a literal in environment.js; VIS-11): road manhole cover decals placed per segment from
    // the segment rng — up to `max` per segment, |x| band inside the lanes (m), cover radius (m), lift above the road (m;
    // depth-safe without polygon offset at 160 m), chance per slot
    manhole: { max: 2, chance: 0.42, x: [1.0, 2.6], r: 0.4, lift: 0.012 },
  },
  textures: {
    road: [512, 1024], digitAtlas: [1024, 256], glow: [128, 128], smoke: [256, 256], windows: [256, 256], particle: [64, 64], muzzle: [128, 64], dust: [32, 32], icons: [512, 128],
    // r7 (perf-render:5): 1500 → 500 ms. Since round 6 an atlas painted with the fallback face is re-drawn once the font
    // lands ('loadingdone' / verify), so the long wait only delayed a first load on a slow link
    font: 'Lilita One', fontWaitMs: 500,
  },
  atlas: {
    cell: [102, 128], glyphPx: 100, strokePx: 18, padPx: 8, insetPx: 2, anisotropy: 4,   // strokePx 12 → 18 (round-2 QA VIS-12: the outline must survive at ≈ 29 px)
    rows: [['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'], ['+', '−', '×', '÷', 'M', 'A', 'X', '.', '★', '⚡']],   // row 1 glyphs; ops map '-' → '−', 'x' → '×', '/' → '÷'
    advance: { digit: 0.62, '+': 0.55, '−': 0.5, '×': 0.6, '÷': 0.6, M: 0.7, A: 0.62, X: 0.62, '.': 0.3, '★': 0.7, '⚡': 0.6 },   // em
    fallbackFont: 'system-ui, sans-serif',   // a row-1 symbol cell without a shape painter falls back to the system font (round-3 verify: ★ / ⚡ are drawn as shapes)
  },
  icons: {
    order: ['shotgun', 'minigun', 'rocket', 'rail', 'laser', 'armor', 'chip', 'booster', 'magnet', 'sniper', 'medic', 'flame', 'drone', 'apc', 'coins', 'star'],   // 16 cells of 32 px
    row2: ['kit', 'kit2', 'airstrike', 'flare', 'supply', 'planks', 'plate', 'sprint'],   // 1.5.0: + the DROP (chase) and PLATE (escort) buttons
    ofItem: { 'item.kit': 'kit', 'item.kit2': 'kit2', 'weapon.shotgun': 'shotgun',   // 1.4.0: row2 (kits, the airstrike, flare, supply)
              'weapon.minigun': 'minigun', 'weapon.rocket': 'rocket', 'weapon.railgun': 'rail', 'weapon.laser': 'laser',
              'gear.armor': 'armor', 'gear.chip': 'chip', 'gear.booster': 'booster', 'gear.magnet': 'magnet',
              'troop.sniper': 'sniper', 'troop.medic': 'medic', 'troop.flamer': 'flame', 'troop.drone': 'drone', 'troop.apc': 'apc', coins: 'coins' },
    // 1.8.0: the zombies' portraits in the FIELD GUIDE, drawn from their own bodies (ui.js drawFace): bitmap px, the jump in depth (m) that gets
    // an ink line, the light (ambient, key, the key's direction: right, up, front); per type turned, nodding (rad), the picture's width, how far
    // it sits below the head's middle (m), the jaw open (rad)
    face: { px: 144, ink: 0.06, light: [0.42, 0.62, -0.42, 0.68, 0.6], behind: 0.6,
      walker: [-0.35, 0.12, 0.6, -0.01, 0.45], runner: [-0.6, 0.12, 0.62, 0, 0.45], crawler: [-0.4, 0.18, 0.63, -0.02, 0.55], brute: [-0.35, 0.12, 0.76, -0.01, 0.4],
      spitter: [-0.4, 0.1, 0.76, 0.06, 0.1] },
  },
});

// ==== PALETTE ================================================================================
// GDD §15 (plus the colours named in §4.1 / §5 / §12 / §14); ARCHITECTURE §8.8.
// Hex numbers are sRGB 0xRRGGBB (MaterialLibrary.standard → Color.setHex). HDR triplets are LINEAR
// [r, g, b] with values 2–4 (hdrBasic → setRGB(r, g, b, LinearSRGBColorSpace), never double-converted).
// Alphas, intensities and fractions sit next to the colour they belong to.
//
// Key tree (every colour in the game lives here):
//   sky.{zenith, upper, horizon, glow, sun}   + sky.stops.{zenith, upper, horizon, glow} (dome y 1 → 0),
//                                               sky.sunAzimuthDeg, sky.sunElevationDeg, sky.fogMix (= RENDER.skyFogMix)
//   fog   ground   shadowTint
//   road.{asphalt, crack, patch, dash, edge, curb, shoulder, tyre}
//        + road.asphaltNoise, road.dashM, road.dashGapM, road.dashWorn, road.tyreOpacity
//   props.{barricade, barricadeRed, barricadeWhite, car[4], rust, glass, tyre, sandbag[2], building, window, windowLit, tree, smoke[2], dust, coin, coinEmissive}
//        + props.windowLitFraction, props.windowLitEmissive, props.dustOpacity, props.coinEmissiveIntensity
//   soldier.{uniform, webbing, helmet, skin, rifle, boots, backpack}
//   troop.{sniperCoat, sniperLens, flamerSuit, flamerTank, flame, medic, medicCross, drone, droneLed, apc, apcLight}
//   zombie.{walker, runner, crawler, brute, spitter}.{skin, pale, cloth, pants, eyes}  + zombie.{shirts[4], hoods[4], backs[4], hairs[4], bone, flesh, mouth, goo, glow, hair},
//         zombie.eyesEmissive, zombie.burning
//   boss.{plates, core, rage, shield, bone} + boss.coreEmissive (his skin: the form files' own colours)
//   goo.{blob, dark, splat} (1.8.0: what zombies and bosses are made of)
//   crate.{body, lid, seam}                  (pickups.js crate look: wood brown, olive canvas lid, brand-orange seams)
//   gate.{plus, mult, minus, div, zero, item}.{tint, frame} + gate.max      (the SAME object as GATE_RULES.colors)
//   glyph.{fill, outline} + glyph.emissive
//   tracer.{rifle, shotgun, minigun, laser, railgun, sniper, drone} (HDR)
//   fx.{spark, muzzle, gold, blue, acid, armor, flame, smoke, dust, white, laser, rail, rocket, splash, confetti[6]}
//   ui.{bgPanel, primary, primaryText, primaryBorder, secondary, danger, success, text, textMuted, coin, bossBar, bossTrack, focus,
//       pauseDim, progressFill, bossBarPhase2, bossBarPhase3, bossBarShield, hintText} + ui.bgPanelAlpha
//   flash.{gain, loss}  + flash.white, flash.red, flash.weaponEdge (screen / label flashes)
//   material.{cloth, skin, car, asphalt, coin, metal, glass, rubber}.{roughness, metalness}
export const PALETTE = deepFreeze({
  sky: {
    zenith: 0x182544, upper: 0x5B3A6E, horizon: 0xFF7A2F, glow: 0xFFC46B, sun: 0xFFF1C2,
    stops: { zenith: 1.0, upper: 0.45, horizon: 0.12, glow: 0.0 },      // dome gradient stops (y)
    sunAzimuthDeg: 35, sunElevationDeg: 9,                              // sun disc position
    fogMix: 0.15,                                                        // bottom 15 % mixed to the fog colour
  },
  fog: 0xD8744A,
  ground: 0x5A4634,
  shadowTint: 0x1E6C7A,                                                  // teal shadow tint (grade)
  road: {
    asphalt: 0x3B3B44, asphaltNoise: 0.06,                               // ±6 % noise
    crack: 0x24242B, patch: 0x45454E,
    dash: 0xE6CF72, dashM: 3, dashGapM: 3, dashWorn: 0.35,               // centre dashes 3 m / 3 m, 35 % worn
    edge: 0xD6D6CC, curb: 0x7A7570, shoulder: 0x6B5A48,
    tyre: 0x2A2A30, tyreOpacity: 0.3,
  },
  props: {
    barricade: 0x9A9A94, barricadeRed: 0xD43B2E, barricadeWhite: 0xF2F2EA,
    car: [0x7A2E2A, 0x2E5A7A, 0x6E6E6E, 0xA8893A], rust: 0x6B3A1E, glass: 0x1C2430, tyre: 0x1E1E1E,
    sandbag: [0xA08A5C, 0x7E6B45],
    building: 0x6B6058, window: 0x1C2430, windowLit: 0xFFB36B, windowLitFraction: 0.15, windowLitEmissive: 1.6,
    tree: 0x4A3A2E,
    smoke: [0x5A5A5A, 0x2A2A2A],
    dust: 0xFFD9A8, dustOpacity: 0.18,                                   // additive motes
    coin: 0xFFD23F, coinEmissive: 0xFFB02E, coinEmissiveIntensity: 0.4,  // metalness 0.9 / roughness 0.25 → material.coin
  },
  soldier: { uniform: 0x718046, webbing: 0x4A5230, helmet: 0x7C8C4A, skin: 0xE3B48E, rifle: 0x262626, boots: 0x3A2E22, backpack: 0x4E5633,
             accent: 0xD9B25A,                                           // extra (CHR-3): tan bedroll on the backpack — the squad must pop against the asphalt (GDD §1/§3.1)
             magnetGlow: 0xC77DFF },                                     // extra (CHR-2): magnet "helmet rings glow purple" (= GEAR.magnet.color; GDD §8.2)
  troop: {
    sniperCoat: 0x35475A, sniperLens: 0x7FE8FF,
    flamerSuit: 0x7A4A2A, flamerTank: 0xE07A2A, flame: 0xFFB347,
    medic: 0xF0F0EA, medicCross: 0xD83A3A,
    drone: 0x8A94A0, droneLed: 0x39E58C,
    apc: 0x4F5A3A, apcLight: 0xFFF1C2,
  },
  zombie: {
    walker:  { skin: 0x8DB876, pale: 0xA9CC8C, cloth: 0x6A6A76, pants: 0x5C5668, eyes: 0xFFE14D },
    runner:  { skin: 0xB9C478, pale: 0xCDD78C, cloth: 0x80482F, pants: 0x5C464E, eyes: 0xFFE14D },
    crawler: { skin: 0x7DA56C, pale: 0x9ABE82, cloth: 0x55555E, pants: 0x3E3A44, eyes: 0xFFE14D },
    brute:   { skin: 0x6E8F60, pale: 0x8FAE74, cloth: 0x4A4652, pants: 0x4A4652, eyes: 0xFF7A1F },
    spitter: { skin: 0x98B874, pale: 0xB6D088, cloth: 0x5A5662, pants: 0x5C5468, sacs: 0xC7E84B, eyes: 0xC7E84B },
    shirts: [0x62626A, 0x744C46, 0x485462, 0x68643F],                    // a walker's or a crawler's cloth: one of four,
    hoods: [0x80482F, 0x7A4232, 0x825238, 0x6C3E30],                     // a runner's hood: rust, its sign from the front,
    backs: [0x80482F, 0x4A3A30, 0x5A4636, 0x423730],                     // the same in a chase, which shows a whole horde from behind: a few rust ones in a dark crowd,
    hairs: [0x322D2A, 0x87A35C, 0x5C4836, 0x464C34],                     // a walker's hair (the green one is bald)
    bone: 0xE2D6B2, flesh: 0x9A3F74, mouth: 0x2A1026, goo: 0x8CF044, glow: 0x5FA828, hair: 0x322D2A,
    eyesEmissive: 1.5,
    burning: 0xFF8A2A,                                                   // flamer burn emissive tint (GDD §8.3 "orange emissive")
  },
  boss: {
    plates: 0x2F2F33, core: 0xFF4A1F, coreEmissive: 3,                  // plates = the splinters of a torn one
    rage: 0xFF3B4E,                                                     // phase-3 rage glow
    shield: 0x7FE8FF,                                                    // Colossus shield / ring gauge
    bone: 0xD9CBA4,                                                     // 1.8.0: bits of bone when he bursts
  },
  // 1.8.0: cartoon goo instead of blood. blob = what flies and drips (= the drool of the bosses, bossforms.js), dark = its thick edge,
  // splat = the puddle on the road: darker than the acid that hurts (fx.acid), which alone glows and has a rim
  goo: { blob: 0x74D838, dark: 0x26481A, splat: 0x4C8F1E },
  crate: { body: 0x7E6B45, lid: 0x4E5633, seam: 0xFFB02E },             // = props.sandbag[1], soldier.backpack, ui.primary (pickups crate)
  gate: GATE_RULES.colors,                                               // mirror (same frozen object): plus/mult/minus/div/zero/item.{tint,frame}, max
  glyph: { fill: 0xFFFFFF, outline: 0x0B0F1A, emissive: 0.82 },         // round-2 QA GAT-7: linear white just under RENDER.bloom.threshold 0.85 — no bloom halo bleeds into the panel (≥ 3:1 glyph contrast); ACES still maps it near-white
  tracer: {                                                              // HDR linear triplets
    rifle: [2.6, 1.7, 0.6], shotgun: [3.0, 2.0, 1.0], minigun: [3.4, 2.6, 0.35], laser: [0.5, 2.6, 3.2], railgun: [2.0, 3.6, 4.0], sniper: [3.6, 1.2, 1.2],
    // rifle stays golden through ACES (J1 warm tracer), minigun yellow (= WEAPONS.minigun.tracer), laser cyan (= WEAPONS.laser.tracer, GDD §8.1)
    drone: [2.0, 3.6, 2.4],                                              // green-white, matches troop.droneLed
  },
  fx: {
    spark: 0xFFF1B0,                                                     // J2 / J3 hit sparks
    muzzle: 0xFFE38A,                                                    // J1 muzzle flash
    gold: 0xFFD166,                                                      // J4 MAX sparks
    blue: 0x2E9BFF,                                                      // J5 flip sparks, armour plate shatter
    acid: 0x9BE84B,                                                      // J22 spit splash / green particles, spitter telegraph arc
    armor: 0x2E9BFF,                                                     // shoulder glint
    flame: 0xFFB347,
    smoke: 0x5A5A5A,
    dust: 0xC9B79A,                                                      // near-miss / crawler dust puffs
    white: 0xFFFFFF,
    laser: 0x4AF0FF, rail: 0x9FDCFF, rocket: 0xFF9A3C,                   // beam / bolt / explosion burst tints
    splash: 0x9BE84B,
    confetti: [0xFFB02E, 0x2E9BFF, 0x3BE57A, 0xFF3B4E, 0xC77DFF, 0xFFD23F],
    // round 7: acid landing marks read as a hazard, not a heal pad (r7 teaching:7) — every other rim dash in this orange-red
    // around the acid-green ring, and a diagonal × at the centre; the brute's own telegraph colour (r7 brute look): amber, apart
    // from the boss slam ring (boss.rage) and the acid green
    hazard: 0xFF3311,
    brute: 0xFF6A14,
  },
  ui: {
    bgPanel: 0x0F1626, bgPanelAlpha: 0.88,
    primary: 0xFFB02E, primaryText: 0x1A1200, primaryBorder: 0xB5741A,
    secondary: 0x2E9BFF,
    danger: 0xFF3B4E, success: 0x3BE57A,
    text: 0xF4F1EA, textMuted: 0x9AA3B5,
    coin: 0xFFD23F,
    bossBar: 0xFF3B4E, bossTrack: 0x2A0F14, bossBarPhase2: 0xFFB02E, bossBarPhase3: 0xFF3B4E, bossBarShield: 0x6E7A8A,
    focus: 0x2E9BFF,
    pauseDim: 0x080C16,
    progressFill: 0x3BE57A,
    hintText: 0xF4F1EA,
  },
  flash: {
    gain: 0x5CFF8A, loss: 0xFF4040,                                      // count label flashes (GDD §5)
    white: 0xFFFFFF,                                                     // boss phase / death, red-gate flip, rail
    red: 0xFF3B4E,                                                       // negative pass vignette, chew pulse
    weaponEdge: 0xFFB02E,                                                // default screen-edge glow (weapons override with WEAPONS[k].color)
  },
  material: {                                                            // GDD §15 "Materials"
    cloth: { roughness: 0.85, metalness: 0.0 },
    skin: { roughness: 0.8, metalness: 0.0 },
    car: { roughness: 0.55, metalness: 0.4 },
    asphalt: { roughness: 0.92, metalness: 0.0 },
    coin: { roughness: 0.25, metalness: 0.9 },
    metal: { roughness: 0.5, metalness: 0.6 },
    glass: { roughness: 0.2, metalness: 0.1 },
    rubber: { roughness: 0.95, metalness: 0.0 },
  },
});

// ==== DISTRICTS ==============================================================================
// Round 5 (art direction, then the round-5 tech-art / UX review): six visual districts, five campaign levels each
// (cycling past L30), rotating every three chunks in endless. Spec, readability maths and module contracts:
// docs/DISTRICTS.md (ARCHITECTURE §8.10).
//   • DISTRICTS[0] (SUNSET BOULEVARD, L1–5) IS the shipped look: every value is read from WORLD / RENDER / PALETTE
//     (the sky-shader literals that become uniforms — disc edge 0.9995 / 0.9998, skyline threshold 0.965 — and the
//     roof-snow colour, unused at amount 0, carry literal values), so L1–5 cannot drift.
//   • Every district has the same key tree as DISTRICTS[0] (render.setDistrict lerps them key by key).
//   • Colours are sRGB hex (Color.setHex); `gain` / `*Emissive` / `intensity` values are linear multipliers.
//   • Fixed across districts on purpose (docs/DISTRICTS.md §1, §4): bloom.threshold (= RENDER.bloom.threshold: the glyph
//     emissive 0.82 sits just under it, GAT-7), grade.saturation ≥ 1.12 (gate hues are a type cue), fog.near ≥ 38
//     (the 36 px gate at z = −26 stays unfogged), fog.farScale 0.95–1.05, the gate colours themselves (GATE_RULES.colors).
//   • sun.offset is a direction AND a distance (docs/DISTRICTS.md §6.1 shadow box): its azimuth stays within ±31° of −z
//     and its length keeps the shadow camera's near plane behind z = −23 m, so shadows reach as far ahead as in District 1.
//   • weather never outshines the value glyph (docs/DISTRICTS.md §2 weather rule): luma(lin(color))·gain ≤ 0.5 on 'normal'
//     blending, luma·gain·opacity ≤ 0.26 on 'add'; embers are the one HDR weather on purpose.
//   • props: the 8 environment prop slots (one InstancedMesh each, material fixed per slot) → the kind each slot shows in
//     this district (a DISTRICT_PROPS key whose `slot` matches) + weight (count / presence multiplier, 0–1; the building
//     slot's weight is its near-row presence multiplier, ≤ 1.25, presence clamped to 1) + optional `tint` (linear × on the
//     per-instance colour) and `layout` overrides (merged over the kind's layout; building `far` = far-row presence
//     multiplier, default 1).
//   • lamps: `layout` ('mixed' = RENDER.env.layout.lamp presence / broken; 'all' = every lamp present and upright at every
//     density) and `lit` ('mixed' = the seeded lit share; 'all' = every upright lamp lit; 'none' = none lit) apply to the
//     `lamppost` kind only; road light pools need layout 'all' here AND in every district that rotates into this one
//     with the lamppost kind unchanged (docs/DISTRICTS.md §3.3).
const DISTRICT_SLOTS = ['barricade', 'sandbags', 'car', 'building', 'tree', 'rubble', 'lamppost', 'smoke'];

/** Prop kinds the districts map onto the 8 slots. `builtin` kinds are environment.js's own geometries and
 *  RENDER.env.layout placements (unchanged); the others are models.js geometries (`geo.<kind>`, docs/DISTRICTS.md §7:
 *  feet at y = 0, position / normal / uv / color (linear, itemSize 3), no uv1 / tangent / morph; colour components > 1
 *  encode emissive radiance on the emissive slots — barricade and lamppost — gated per instance by iEmit). `per` =
 *  instances per 30 m segment (the slot's capacity = 6 × the largest `per` of its kinds); `placer` names the
 *  environment placement routine; `layout` its parameters (x = |x| band of the instance centre from the road centre
 *  line, m; a key the kind leaves out takes the placer default of docs/DISTRICTS.md §7.2, NEVER the RENDER.env.layout
 *  value of the built-in kind). Non-builtin kinds also carry:
 *    half       [hx, hz] half extents in local x / z (m, before scale); the placer keeps |x| ≥ DISTRICT_RULES.edgeClearX +
 *               the instance's half extent across the road (random-yaw kinds: max(hx, hz) × scale), so no new prop or
 *               glow ever reaches the curb or the lanes;
 *    poseY      cars placer only: [y on its roof, y on its side] (m) for the flipped / onSide poses (the built-in car's 1.37 / 0.9);
 *    layout.sink / .lean / .every   optional: metres the instance stands in the ground; a random tilt (rad, full range); [n, i] = one in every
 *               n-th segment, counted from segment i, at every density (a landmark). Left out = 0 / 0 / none;
 *    smokeY     base height (m, × instance y scale) of a smoke column anchored to this kind (DISTRICTS[i].smoke.anchor);
 *    castShadow false = the slot mesh casts no shadow while this kind is shown (default true);
 *    titleOut   tree slot: on the landscape title the trees on the right step this far outwards (m): its camera stands at x 4.
 *  Two layout keys draw an avenue: even (scatter) = equal steps along the road instead of random ones, the value is the random
 *  share of a step; fence (chain) = one straight run per segment on one side, the built-in barricades then keep to the other. */
export const DISTRICT_PROPS = deepFreeze({
  // ---- built-in (Sunset Boulevard) ----
  barricade:  { slot: 'barricade', builtin: true, per: 8, placer: 'chain' },
  sandbags:   { slot: 'sandbags',  builtin: true, per: 5, placer: 'scatter' },
  car:        { slot: 'car',       builtin: true, per: 4, placer: 'cars' },
  building:   { slot: 'building',  builtin: true, per: 5, placer: 'buildings' },
  tree:       { slot: 'tree',      builtin: true, per: 6, placer: 'scatter' },
  rubble:     { slot: 'rubble',    builtin: true, per: 8, placer: 'scatter' },
  lamppost:   { slot: 'lamppost',  builtin: true, per: 4, placer: 'lamps' },
  smoke:      { slot: 'smoke',     builtin: true, per: 2, placer: 'smoke' },
  // ---- Overcast Highway ----
  barrier:    { slot: 'barricade', per: 6, tris: 220, placer: 'chain', half: [1.5, 0.3],
                layout: { x: [4.9, 5.5], chain: 3.05, maxChain: 4, yaw: 'along', jitter: 0.1, diagonal: 0, toppled: 0.05, emitOn: 0 },
                colors: { concrete: 0xA4A39C, stripe: 0xE8E4D8, stain: 0x6E6A62, reflector: 0xFFB02E }, emissive: 1.4 },
  cones:      { slot: 'sandbags', per: 5, tris: 300, placer: 'scatter', half: [0.8, 0.8],
                layout: { x: [5.4, 6.8], yaw: 'random', scale: [0.9, 1.15] },
                colors: { cone: 0xF06A2A, band: 0xF2F2EA, base: 0x2A2A30, drum: 0xE8662A } },
  billboard:  { slot: 'tree', per: 1, tris: 190, placer: 'scatter', half: [3.4, 0.6],
                layout: { x: [10, 14], yaw: 'face', jitter: 0.35, scale: [0.9, 1.1], chance: 0.6 },
                colors: { post: 0x5A5A5E, frame: 0x3A3A3E, panel: [0xC8B48A, 0x8AA4B4, 0xB4786A], faded: 0xD8D2C4 } },
  truck:      { slot: 'rubble', per: 1, tris: 420, placer: 'cars', half: [1.25, 4.4], poseY: [3.2, 1.25],
                layout: { x: [8.2, 11.0], cross: 0.15, flipped: 0.05, onSide: 0.35, yawJitter: 0.5, burnt: 0, dark: [0.75, 1.0], chance: 0.7 },
                colors: { paint: [0xD8D4CC, 0x9AA6B0, 0xB04A3A, 0xC8C2B4], chassis: 0x2A2A2E, glass: 0x1C2430, tyre: 0x1E1E1E, rust: 0x6B3A1E } },   // paint: one per instance (cab + box, the cars rule)
  // ---- Night City ----
  neon:       { slot: 'barricade', per: 3, tris: 160, placer: 'chain', half: [0.6, 0.1],
                layout: { x: [8.8, 10.2], chain: 1.0, maxChain: 1, yaw: 'face', jitter: 0.4, diagonal: 0, toppled: 0, emitOn: 0.92 },
                colors: { box: 0x26262E, pole: 0x3A3A40, tubes: [0xFF4FD8, 0x46F2FF, 0xFFB347] }, emissive: 2.6 },
  // ---- Toxic Industrial ----
  barrel:     { slot: 'barricade', per: 6, tris: 380, placer: 'chain', half: [0.9, 0.9],
                layout: { x: [5.4, 7.4], chain: 1.4, maxChain: 2, yaw: 'random', jitter: 0, diagonal: 0, toppled: 0, emitOn: 0.7 },
                colors: { drum: [0xC8A020, 0x2E5A8A, 0x8A3A2A], band: 0x2A2A2A, hazard: 0xE8C020, ooze: 0xA8FF3A }, emissive: 2.2 },
  container:  { slot: 'sandbags', per: 2, tris: 140, placer: 'scatter', half: [3.03, 1.22],
                layout: { x: [8.0, 12.5], yaw: 'along', jitter: 0.25, scale: [1, 1] },
                colors: { paint: [0x8A4A2A, 0x2E6A6A, 0x707070, 0xA88A3A], rib: 0x2A2A2E, door: 0x4A4A4E } },   // paint: one per instance
  smokestack: { slot: 'tree', per: 1, tris: 260, placer: 'scatter', half: [1.4, 1.4], smokeY: 20.5, castShadow: false,
                layout: { x: [15, 26], yaw: 'random', scale: [0.85, 1.25], chance: 0.75 },
                colors: { brick: 0x6A3A2A, band: [0xE8E4D8, 0xB83A2E], cap: 0x2A2624, ladder: 0x4A4A4E } },
  pipe:       { slot: 'rubble', per: 3, tris: 300, placer: 'chain', half: [3.0, 0.5],
                layout: { x: [6.4, 7.6], chain: 6.0, maxChain: 3, yaw: 'along', jitter: 0.04, diagonal: 0, toppled: 0, emitOn: 0 },
                colors: { pipe: [0x8A8A70, 0xB0A040], support: 0x4A4A4E, rust: 0x6B3A1E, valve: 0xB83A2E } },
  puddle:     { slot: 'lamppost', per: 4, tris: 60, placer: 'scatter', half: [0.8, 0.6], castShadow: false,
                layout: { x: [5.6, 8.0], yaw: 'random', scale: [0.8, 1.3], emitOn: 1 },
                colors: { rim: 0x3A3C24, ooze: 0xA8FF3A }, emissive: 1.8 },
  // ---- Ash Wasteland ----
  burningWreck: { slot: 'barricade', per: 2, tris: 420, placer: 'cars', half: [0.9, 2.1], poseY: [1.3, 0.9], smokeY: 0.4,
                layout: { x: [6.6, 9.6], cross: 0.2, flipped: 0.15, onSide: 0.1, yawJitter: 0.9, burnt: 0, dark: [1, 1], emitOn: 1 },
                colors: { char: 0x2A2422, rust: 0x5A2E1A, glass: 0x141414, ember: 0xFF6A1A }, emissive: 2.8 },
  dune:       { slot: 'sandbags', per: 3, tris: 120, placer: 'scatter', half: [4.0, 2.2],
                layout: { x: [8.5, 15], yaw: 'along', jitter: 0.6, scale: [0.8, 1.6], squash: [0.7, 1.2] },
                colors: { sand: 0x8A6A44, crest: 0xA88458, ash: 0x4A403A } },
  rock:       { slot: 'rubble', per: 6, tris: 140, placer: 'scatter', half: [1.0, 1.0],
                layout: { x: [6.0, 14], bias: 'shoulder', yaw: 'random', scale: [0.6, 1.6], squash: [0.6, 1.1] },
                colors: { rock: [0x6A5E54, 0x7A6E62, 0x54504C] } },
  // ---- Frozen Outskirts ----
  snowbank:   { slot: 'sandbags', per: 4, tris: 100, placer: 'scatter', half: [2.25, 0.8],
                layout: { x: [5.9, 7.4], yaw: 'along', jitter: 0.15, scale: [0.9, 1.4] },
                colors: { snow: 0xE4ECF4, shade: 0xB8C6D4, dirt: 0x6E7884 } },
  frozenCar:  { slot: 'car', per: 4, tris: 560, placer: 'cars', half: [0.9, 2.1], poseY: [1.52, 0.9],
                layout: { x: [6.7, 9.8], cross: 0.15, flipped: 0.05, onSide: 0.04, yawJitter: 0.9, burnt: 0, dark: [0.72, 1.0], frost: 0.6 },
                colors: { snow: 0xF0F4F8, ice: 0xB8D0E0, frost: 0xE4ECF4 } },
  pine:       { slot: 'tree', per: 10, tris: 200, placer: 'scatter', half: [1.6, 1.6],
                layout: { x: [7.8, 16], yaw: 'random', lean: 0.05, scale: [0.8, 1.5] },
                colors: { trunk: 0x4A3A2E, needles: [0x2E4A3A, 0x3A5444], snow: 0xEEF4F8 } },
  // ---- Low Tide Road ----
  lighthouse: { slot: 'tree', per: 1, tris: 312, placer: 'scatter', half: [2.8, 2.8], castShadow: false,
                layout: { x: [9.5, 11.5], yaw: 'random', scale: [0.85, 1], every: [3, 0], keep: 3 },   // so one is in sight at the horde (m 655) and at the bosses (m 1559)
                colors: { rock: 0x6E6A64, band: [0xD8362A, 0xF4F2EA], cap: 0x2A3440, glass: 0xFFE8A0 } },
  reef:       { slot: 'sandbags', per: 4, tris: 196, placer: 'scatter', half: [1.7, 1.0],
                layout: { x: [7.8, 13], bias: 'shoulder', yaw: 'random', scale: [0.8, 1.5], squash: [0.85, 1.15], sink: 0.15, keep: 1.9 },
                colors: { rock: [0x7C776E, 0x8E887C, 0x6A665F], wood: 0xB8946C, wet: 0x5E4E40 } },
  buoy:       { slot: 'barricade', per: 3, tris: 168, placer: 'chain', half: [0.85, 0.85],
                layout: { x: [7.4, 10], chain: 3, maxChain: 1, yaw: 'random', jitter: 0, diagonal: 0, toppled: 0, emitOn: 0.9, sink: 0.3, lean: 0.5, keep: 1.1 },
                colors: { body: 0xE0301E, band: 0xF4F2EA, lamp: 0xFFC24A }, emissive: 2.4 },
  boat:       { slot: 'rubble', per: 1, tris: 440, placer: 'cars', half: [1.1, 2.7], poseY: [0, 0.75],   // two boats in one shape, one of them under the ground: about 220 to see
                layout: { x: [9, 12], cross: 0.35, flipped: 0.5, onSide: 0, yawJitter: 1.2, burnt: 0, chance: 0.9, sink: 0.3, lean: 0.4, keep: 2.9 },
                colors: { hull: [0x1E78C8, 0xE8452C], keel: 0x7A2A24, deck: 0xB08858, trim: 0xF4F2EA, glass: 0x1C2C3C, crate: 0xF0A020 } },
  // ---- Blossom Valley ----
  fence:      { slot: 'sandbags', per: 7, tris: 48, placer: 'chain', half: [1.5, 0.15],
                layout: { x: [5.15, 5.25], chain: 3, yaw: 'along', fence: 1 },
                colors: { wood: 0xC8A684 } },
  flowers:    { slot: 'rubble', per: 6, tris: 192, placer: 'scatter', half: [0.95, 0.8],
                layout: { x: [5.6, 11], bias: 'shoulder', yaw: 'random', scale: [0.7, 1.3] },
                colors: { leaf: 0x6E9A3E, heart: 0xF09A10, flower: [0xFFF4F0, 0xFF8FB4, 0xFFF4F0, 0xFF8FB4, 0xFFD24A] } },
  blossom:    { slot: 'tree', per: 12, tris: 313, placer: 'scatter', half: [2.3, 2.3], titleOut: 2.5,
                layout: { x: [6.6, 13], bias: 'shoulder', even: 0.3, yaw: 'random', lean: 0.06, scale: [0.85, 1.2] },
                colors: { trunk: 0x5A3E38, crown: [0xFF6FA4, 0xFFD6E0] } },
});

/** Rotation, fade, swap and banner rules (docs/DISTRICTS.md §3, §5, §7.2). */
export const DISTRICT_RULES = deepFreeze({
  slots: DISTRICT_SLOTS,
  firstCount: 6,                   // the first journey: L1–60 run through these places twice, endless keeps to them; the places after them come once, from L61 on
  levelsPerDistrict: 5,            // L1–5 → 1, L6–10 → 2 … L26–30 → 6, L31–60 the same six again; then see districtForLevel
  endlessChunksPerDistrict: 3,     // endless chunks 1–3 → 1, 4–6 → 2 … 16–18 → 6, 19 → 1 …
  fadeSeconds: 4,                  // endless cross-fade (lights, fog, sky, materials); 0 = snap (level start, title)
  fadeGateClearZ: -26,             // an endless rotation waits until no live gate event is at z < this (spawn → 36 px point) …
  fadeDeferMaxM: 150,              // … (and for the next gate and a live mini-boss, §3.2) but never more than this many metres past the boundary
  fadeNextGateFrac: 0.8,           // … and until the next gate event is ≥ this × fadeSeconds × roadSpeed ahead (spawns at eased fade ≥ 0.968)
  swapDip: [0.45, 0.55],           // fade fraction where the weather AND the skyline silhouette are at zero and swap theme / columns
  hiddenBeyondZ: -100,             // segments whose near edge is beyond this are fully fogged (prop refill re-places them)
  edgeClearX: 4.5,                 // m: no non-builtin prop footprint (or its glow) comes nearer the road centre line (curb outer edge 4.3)
  // wet-road puddles reflect the sky horizon colour × this × Schlick fresnel × the puddle mask (0 = the spec's sun sheen
  // only; inert where road.puddles is 0). Round-5 integration: 0.5 → 0.3 — at 0.5 the grazing-angle reflection behind the
  // 36 px gates lifted the road beside them (bluish-grey) until Overcast's item panel and Toxic's × panel fell under the
  // §4.3 floor of 15 ΔE00 (DISTRICTS.md §13); 0.3 keeps the puddles reading as wet patches, not black potholes
  puddleReflect: 0.3,
  // round-5 art review (docs/build/r5-art.md): near the camera the steep-view fresnel (≈ 0.02–0.05) left the smooth puddles
  // as black holes ringed by a bright crescent; the reflection factor is at least puddleReflectFloor up to
  // puddleFloorFadeM[0] m of view distance, fading out by [1] (the road beside the 36 px gate is 37 m away and keeps the
  // integration's readability numbers). A puddle inside a light pool (Night City) adds pool radiance × poolPuddleGlint on top
  // of the lit asphalt: the wet road mirrors the streetlight. All inert where road.puddles is 0
  puddleReflectFloor: 0.3,
  puddleFloorFadeM: [18, 35],
  poolPuddleGlint: 0.12,
  // round 7 (r7, explain:4): the banner is a small "NAME · k/5" tag at every run start (retries included) and a big "NEW
  // DISTRICT n" card (newSeconds) on a district's first level and at every endless rotation; both fade on the theatre clock
  banner: { seconds: 1.6, newSeconds: 2.8, inSeconds: 0.22, outSeconds: 0.3, risePx: 6 },
});

const SKY_ENV = RENDER.env.sky;
const DIST_SUNSET = {
  id: 'sunset', index: 1, name: 'SUNSET BOULEVARD', label: 'DISTRICT 1 · SUNSET BOULEVARD', levels: [1, 5], accent: PALETTE.ui.primary,
  sky: {
    zenith: PALETTE.sky.zenith, upper: PALETTE.sky.upper, horizon: PALETTE.sky.horizon, glow: PALETTE.sky.glow,
    stops: [PALETTE.sky.stops.zenith, PALETTE.sky.stops.upper, PALETTE.sky.stops.horizon, PALETTE.sky.stops.glow], fogMix: PALETTE.sky.fogMix,
    disc: { color: PALETTE.sky.sun, azimuthDeg: PALETTE.sky.sunAzimuthDeg, elevationDeg: PALETTE.sky.sunElevationDeg,
            edge: [0.9995, 0.9998],                              // the SKY_FRAG smoothstep literals (disc outer / inner cos)
            boost: SKY_ENV.discBoost, haloWide: SKY_ENV.haloWide, haloTight: SKY_ENV.haloTight, mottle: 0 },
    horizonWarm: SKY_ENV.horizonWarm, awayDarken: SKY_ENV.awayDarken,
    cloud: { opacity: SKY_ENV.cirrus, cover: 0, drift: SKY_ENV.cirrusDrift },
    stars: { density: 0, gain: 0 },
    skyline: { mix: SKY_ENV.skylineMix, dark: SKY_ENV.skylineDark, cols: SKY_ENV.skylineCols, lit: SKY_ENV.skylineLit,
               litDensity: 0.035, litColor: PALETTE.props.windowLit },  // 0.035 = the SKY_FRAG step(0.965, …) literal
  },
  fog: { color: RENDER.fogColor, near: WORLD.fog.near, farScale: 1, runupNear: WORLD.fog.runupNear },
  sun: { color: RENDER.sun.color, intensity: RENDER.sun.intensity, offset: RENDER.sun.offset, titleAzimuthDeg: RENDER.title.sunAzimuthDeg },
  hemi: { sky: RENDER.hemi.sky, ground: RENDER.hemi.ground, intensity: RENDER.hemi.intensity, title: RENDER.title.hemi },
  exposure: RENDER.exposure,
  bloom: { strength: RENDER.bloom.strength, radius: RENDER.bloom.radius, threshold: RENDER.bloom.threshold },
  grade: RENDER.grade,
  road: { asphalt: PALETTE.road.asphalt, dash: PALETTE.road.dash, edge: PALETTE.road.edge, curb: PALETTE.road.curb,
          roughness: PALETTE.material.asphalt.roughness, puddles: 0, puddleRoughness: 0.18, pools: null },
  ground: { ground: PALETTE.ground, shoulder: PALETTE.road.shoulder, grass: RENDER.env.ground.grass },
  building: { color: PALETTE.props.building, roofSnow: 0, snowColor: 0xEEF4F8, litFraction: PALETTE.props.windowLitFraction,
              windowColor: PALETTE.props.windowLit, windowEmissive: PALETTE.props.windowLitEmissive, darkFraction: RENDER.env.darkBuildingFraction,
              bounce: RENDER.env.buildingBounce },
  props: {
    barricade: { kind: 'barricade', weight: 1 }, sandbags: { kind: 'sandbags', weight: 1 }, car: { kind: 'car', weight: 1 },
    building: { kind: 'building', weight: 1 }, tree: { kind: 'tree', weight: 1 }, rubble: { kind: 'rubble', weight: 1 },
    lamppost: { kind: 'lamppost', weight: 1 }, smoke: { kind: 'smoke', weight: 1 },
  },
  lamps: { layout: 'mixed', lit: 'mixed', gain: 1 },              // mixed / mixed = RENDER.env.layout.lamp present / broken / dark
  beacon: { gain: 1, blinkRate: RENDER.env.lights.blinkRate, blinkDuty: RENDER.env.lights.blinkDuty },
  smoke: { bottom: PALETTE.props.smoke[0], top: PALETTE.props.smoke[1], emberColor: PALETTE.fx.flame, ember: RENDER.env.smokeColumn.ember,
           alpha: RENDER.env.smokeColumn.alpha, glowBounce: RENDER.env.smokeColumn.glowBounce, chance: RENDER.env.layout.smoke.chance,
           anchor: null, w: RENDER.env.layout.smoke.w, h: RENDER.env.layout.smoke.h },
  weather: { kind: 'dust', color: PALETTE.props.dust, gain: 1, opacity: PALETTE.props.dustOpacity, blend: 'add', density: 1,
             size: RENDER.env.dust.size, drift: RENDER.env.dust.speed, fall: 0, sway: 1, streak: 0, slant: 0, flicker: 1, box: RENDER.env.dust.box },
  zombie: { eyesEmissive: PALETTE.zombie.eyesEmissive },
};

export const DISTRICTS = deepFreeze([
  DIST_SUNSET,
  {
    id: 'overcast', index: 2, name: 'OVERCAST HIGHWAY', label: 'DISTRICT 2 · OVERCAST HIGHWAY', levels: [6, 10], accent: 0x9FB8CC,
    sky: {
      zenith: 0x3C4A58, upper: 0x6A7A8A, horizon: 0x93A2AE, glow: 0x8C9A9E, stops: [1.0, 0.5, 0.14, 0.0], fogMix: 0.17,
      disc: { color: 0xF2F5F8, azimuthDeg: 20, elevationDeg: 26, edge: [0.9985, 0.9995], boost: 0.35, haloWide: 0.3, haloTight: 0.12, mottle: 0 },
      horizonWarm: 0.08, awayDarken: 0.94, cloud: { opacity: 0.85, cover: 0.3, drift: [0.012, 0.004] }, stars: { density: 0, gain: 0 },
      skyline: { mix: 0.5, dark: 0.85, cols: 30, lit: 0, litDensity: 0, litColor: 0xFFE0B0 },
    },
    fog: { color: 0x56625E, near: 38, farScale: 0.95, runupNear: 31 },
    sun: { color: 0xE6ECF2, intensity: 1.5, offset: [4, 16, -10], titleAzimuthDeg: 175 },   // 56° high: render rescales the shadow box bottom (§6.1)
    hemi: { sky: 0xA9B8C6, ground: 0x3E4246, intensity: 1.5, title: 2.6 },
    exposure: 1.1,
    bloom: { strength: 0.5, radius: 0.4, threshold: RENDER.bloom.threshold },
    grade: { shadowTint: 0x24485A, shadowMix: 0.06, shadowLuma: 0.3, highlightTint: 0xE4ECF4, highlightMix: 0.05, highlightLuma: 0.7, saturation: 1.12, vignette: { strength: 0.32, a: 0.5, b: 1.4 } },
    // puddles 0.35 → 0.2: DISTRICTS.md §4.4 fallback step 1 for Overcast (round-5 integration full-dressing pass, §13)
    road: { asphalt: 0x32322F, dash: 0xD9C66C, edge: 0xC8CCCC, curb: 0x6C6E70, roughness: 0.55, puddles: 0.2, puddleRoughness: 0.32, pools: null },
    ground: { ground: 0x43483F, shoulder: 0x50544E, grass: 0x4E5A3E },
    building: { color: 0x6A6C6E, roofSnow: 0, snowColor: 0xEEF4F8, litFraction: 0.04, windowColor: 0xFFE0B0, windowEmissive: 1.2, darkFraction: 0.4, bounce: 0.35 },
    props: {
      barricade: { kind: 'barrier', weight: 1 }, sandbags: { kind: 'cones', weight: 0.8 },
      car: { kind: 'car', weight: 1, layout: { burnt: 0.15 } },
      building: { kind: 'building', weight: 0.15, layout: { far: 0.58 } },                 // highway: few near blocks (High 15 %), far row 0.35
      tree: { kind: 'billboard', weight: 1 }, rubble: { kind: 'truck', weight: 1 },
      lamppost: { kind: 'lamppost', weight: 1 }, smoke: { kind: 'smoke', weight: 1 },
    },
    lamps: { layout: 'all', lit: 'none', gain: 1 },                 // intact highway lamps, unlit at midday (2 → 3 lights them, §3.3)
    beacon: { gain: 1, blinkRate: 0, blinkDuty: [-3, -2] },
    smoke: { bottom: 0x6A6E72, top: 0x3A3E42, emberColor: PALETTE.fx.flame, ember: 1.2, alpha: 0.75, glowBounce: 0.05, chance: 0.2, anchor: null, w: [5.5, 9.5], h: [16, 28] },
    // streaks 0.22 m (fill ≈ 18 % of a Medium frame, 0.35 m was 45 %), slanted 0.2 rad and dim so none reads as a "1" beside a value glyph
    weather: { kind: 'rain', color: 0xC8D4E0, gain: 1, opacity: 0.22, blend: 'add', density: 1, size: 0.22, drift: 0.6, fall: -9, sway: 0.05, streak: 0.06, slant: 0.2, flicker: 0.2, box: [12, 6, 28] },
    zombie: { eyesEmissive: 1.5 },
  },
  {
    id: 'night', index: 3, name: 'NIGHT CITY', label: 'DISTRICT 3 · NIGHT CITY', levels: [11, 15], accent: 0xFF4FD8,
    sky: {
      zenith: 0x03050E, upper: 0x0A1230, horizon: 0x1A2450, glow: 0x2E3460, stops: [1.0, 0.4, 0.1, 0.0], fogMix: 0.15,
      // moon above the portrait gameplay view (top edge +8.7°; it peeked out behind the pause button at −12° / 8°), title centre-right
      disc: { color: 0xDCE6FF, azimuthDeg: 3, elevationDeg: 11, edge: [0.9993, 0.99965], boost: 1.4, haloWide: 0.1, haloTight: 0.22, mottle: 0.35 },
      horizonWarm: 0.15, awayDarken: 0.8, cloud: { opacity: 0.15, cover: 0, drift: [0.004, 0.001] }, stars: { density: 0.012, gain: 0.7 },
      skyline: { mix: 0.12, dark: 0.55, cols: 52, lit: 1.6, litDensity: 0.12, litColor: 0xFFC27A },
    },
    fog: { color: 0x1F2237, near: 40, farScale: 1.04, runupNear: 32 },
    sun: { color: 0xB4C2E8, intensity: 2.4, offset: [-7, 14, -12], titleAzimuthDeg: 175 },   // azimuth −30° (−42° lost the road from the shadow box at z −21)
    hemi: { sky: 0x6A6A78, ground: 0x24242A, intensity: 1.9, title: 3.0 },
    exposure: 1.2,
    bloom: { strength: 0.7, radius: 0.45, threshold: RENDER.bloom.threshold },
    grade: { shadowTint: 0x14286A, shadowMix: 0.1, shadowLuma: 0.3, highlightTint: 0xFFB070, highlightMix: 0.12, highlightLuma: 0.7, saturation: 1.15, vignette: { strength: 0.42, a: 0.5, b: 1.4 } },
    road: { asphalt: 0x363432, dash: 0xD9C46A, edge: 0xC8C8C0, curb: 0x5E5C5A, roughness: 0.6, puddles: 0.25, puddleRoughness: 0.32,
            pools: { color: PALETTE.props.windowLit, intensity: 2.4, radius: [2.6, 3.8] } },
    ground: { ground: 0x24221E, shoulder: 0x302C26, grass: 0x2A2C22 },
    building: { color: 0x4E5060, roofSnow: 0, snowColor: 0xEEF4F8, litFraction: 0.5, windowColor: PALETTE.props.windowLit, windowEmissive: 2.0, darkFraction: 0.1, bounce: 0.35 },
    props: {
      barricade: { kind: 'neon', weight: 1 }, sandbags: { kind: 'sandbags', weight: 0.6 }, car: { kind: 'car', weight: 1 },
      building: { kind: 'building', weight: 1.15, layout: { far: 1.17 } },                  // dense: Medium near 0.96, High far 0.7
      tree: { kind: 'tree', weight: 0.4 }, rubble: { kind: 'rubble', weight: 0.8 },
      lamppost: { kind: 'lamppost', weight: 1 }, smoke: { kind: 'smoke', weight: 1 },
    },
    lamps: { layout: 'all', lit: 'all', gain: 1.35 },
    beacon: { gain: 1, blinkRate: 1.9, blinkDuty: [-0.98, -0.9] },
    smoke: { bottom: 0x2A2C34, top: 0x15161C, emberColor: PALETTE.fx.flame, ember: 3.0, alpha: 0.85, glowBounce: 0.04, chance: 0.25, anchor: null, w: [5.5, 9.5], h: [16, 28] },
    // ash is unlit: gain 0.35 (linear 0.16) — at gain 1 it was 35 × the lit road, glowing grey specks over the glyph plates
    weather: { kind: 'ash', color: 0xB8B4B0, gain: 0.35, opacity: 0.45, blend: 'normal', density: 0.6, size: 0.055, drift: 0.25, fall: -0.45, sway: 0.7, streak: 0, slant: 0, flicker: 0.3, box: [12, 6, 40] },
    zombie: { eyesEmissive: 2.6 },
  },
  {
    id: 'toxic', index: 4, name: 'TOXIC INDUSTRIAL', label: 'DISTRICT 4 · TOXIC INDUSTRIAL', levels: [16, 20], accent: 0xB8E83A,
    sky: {
      zenith: 0x1E2614, upper: 0x4A5428, horizon: 0xA8AC48, glow: 0xC8C878, stops: [1.0, 0.45, 0.12, 0.0], fogMix: 0.18,
      disc: { color: 0xF4F0B0, azimuthDeg: 30, elevationDeg: 10, edge: [0.9992, 0.9997], boost: 1.0, haloWide: 0.3, haloTight: 0.25, mottle: 0 },
      horizonWarm: 0.35, awayDarken: 0.78, cloud: { opacity: 0.3, cover: 0.1, drift: [0.008, 0.003] }, stars: { density: 0, gain: 0 },
      skyline: { mix: 0.55, dark: 0.75, cols: 36, lit: 0.4, litDensity: 0.02, litColor: 0xC8F0A0 },
    },
    fog: { color: 0x6E6A2E, near: 38, farScale: 0.95, runupNear: 31 },
    sun: { color: 0xF4E8A0, intensity: 2.4, offset: [7, 12, -14], titleAzimuthDeg: 175 },
    hemi: { sky: 0xA8A490, ground: 0x3C3A2C, intensity: 1.35, title: 2.7 },
    exposure: 1.1,
    bloom: { strength: 0.7, radius: 0.45, threshold: RENDER.bloom.threshold, pulse: 0.4 },   // pulse (1.8.0): the share of RENDER.bloom's boss-death pulse (absent: all of it, which let the glowing puddles flood half the road)
    grade: { shadowTint: 0x1C4628, shadowMix: 0.1, shadowLuma: 0.3, highlightTint: 0xE6F07C, highlightMix: 0.08, highlightLuma: 0.7, saturation: 1.12, vignette: { strength: 0.4, a: 0.5, b: 1.4 } },
    road: { asphalt: 0x2E3036, dash: 0xD8C860, edge: 0xC8CCB0, curb: 0x6A6A5E, roughness: 0.85, puddles: 0.12, puddleRoughness: 0.32, pools: null },
    ground: { ground: 0x45422C, shoulder: 0x524E34, grass: 0x6A6834 },
    building: { color: 0x5C5E52, roofSnow: 0, snowColor: 0xEEF4F8, litFraction: 0.08, windowColor: 0xD4F0B8, windowEmissive: 1.4, darkFraction: 0.35, bounce: 0.4 },
    props: {
      barricade: { kind: 'barrel', weight: 1 }, sandbags: { kind: 'container', weight: 1 },
      car: { kind: 'car', weight: 0.6, layout: { burnt: 0.4 } },
      building: { kind: 'building', weight: 0.6, layout: { storeys: [2, 4], farStoreys: [4, 7] } },
      tree: { kind: 'smokestack', weight: 1 }, rubble: { kind: 'pipe', weight: 1 },
      lamppost: { kind: 'puddle', weight: 1 }, smoke: { kind: 'smoke', weight: 1 },
    },
    lamps: { layout: 'mixed', lit: 'none', gain: 1 },               // inert here (the lamppost slot shows puddles); a 3 → 4 fade switches Night's lamps off
    beacon: { gain: 1, blinkRate: 1.4, blinkDuty: [-1.6, 1.0] },
    smoke: { bottom: 0x6E7058, top: 0x3A3C2C, emberColor: 0xC8FF5A, ember: 1.5, alpha: 0.8, glowBounce: 0.1, chance: 1, anchor: 'tree', w: [4, 6], h: [12, 20] },
    // pale khaki spores: chartreuse motes drifting over the road read as the spitter's acid (PALETTE.fx.acid #9BE84B: globs, arc telegraph)
    weather: { kind: 'spores', color: 0xCFCBA0, gain: 1, opacity: 0.32, blend: 'add', density: 0.7, size: 0.05, drift: 0.2, fall: -0.12, sway: 0.9, streak: 0, slant: 0, flicker: 0.6, box: [12, 6, 40] },
    zombie: { eyesEmissive: 1.8 },
  },
  {
    id: 'ash', index: 5, name: 'ASH WASTELAND', label: 'DISTRICT 5 · ASH WASTELAND', levels: [21, 25], accent: 0xFF5A2A,
    sky: {
      zenith: 0x140606, upper: 0x3A0E0C, horizon: 0xA8281E, glow: 0xD85A2A, stops: [1.0, 0.45, 0.12, 0.0], fogMix: 0.16,
      disc: { color: 0xFF9A70, azimuthDeg: 6, elevationDeg: 3, edge: [0.9993, 0.99975], boost: 1.2, haloWide: 0.22, haloTight: 0.3, mottle: 0 },
      horizonWarm: 0.55, awayDarken: 0.7, cloud: { opacity: 0.35, cover: 0.05, drift: [0.01, 0.003] }, stars: { density: 0, gain: 0 },
      skyline: { mix: 0.25, dark: 0.8, cols: 34, lit: 0.6, litDensity: 0.02, litColor: 0xFF6A2A },
    },
    fog: { color: 0x4A403C, near: 38, farScale: 0.95, runupNear: 31 },
    sun: { color: 0xFFC0A0, intensity: 2.4, offset: [6.5, 10.5, -21], titleAzimuthDeg: 175 },   // the [5, 8, −16] direction, 24.4 m away: the near plane cut the road at z −20
    hemi: { sky: 0x8A8E90, ground: 0x2E2420, intensity: 1.6, title: 3.0 },
    exposure: 1.1,
    bloom: { strength: 0.65, radius: 0.5, threshold: RENDER.bloom.threshold },
    grade: { shadowTint: 0x3A1410, shadowMix: 0.12, shadowLuma: 0.3, highlightTint: 0xFF9050, highlightMix: 0.12, highlightLuma: 0.7, saturation: 1.12, vignette: { strength: 0.45, a: 0.5, b: 1.4 } },
    road: { asphalt: 0x2E3032, dash: 0xCDAE62, edge: 0xBFB3A0, curb: 0x6E6660, roughness: 0.95, puddles: 0, puddleRoughness: 0.18, pools: null },
    ground: { ground: 0x5A524C, shoulder: 0x6A5A48, grass: 0x2A2624 },
    building: { color: 0x3C3430, roofSnow: 0, snowColor: 0xEEF4F8, litFraction: 0.05, windowColor: 0xFF7A2A, windowEmissive: 2.2, darkFraction: 0.5, bounce: 0.4 },
    props: {
      barricade: { kind: 'burningWreck', weight: 1 }, sandbags: { kind: 'dune', weight: 1 },
      car: { kind: 'car', weight: 0.7, layout: { burnt: 1 } },
      building: { kind: 'building', weight: 0.35, layout: { storeys: [1, 3], far: 0.25 } },
      tree: { kind: 'tree', weight: 0.7, tint: [0.22, 0.2, 0.19] }, rubble: { kind: 'rock', weight: 1 },
      lamppost: { kind: 'lamppost', weight: 1, layout: { broken: 0.5 } }, smoke: { kind: 'smoke', weight: 1 },
    },
    lamps: { layout: 'mixed', lit: 'none', gain: 1 },
    beacon: { gain: 1, blinkRate: 9, blinkDuty: [-1.4, 0.8] },
    smoke: { bottom: 0x2E2622, top: 0x121010, emberColor: 0xFF8A2A, ember: 3.4, alpha: 0.95, glowBounce: 0.15, chance: 0.85, anchor: 'barricade', w: [3.5, 5.5], h: [10, 18] },
    weather: { kind: 'embers', color: 0xFF8A3A, gain: 2.8, opacity: 0.9, blend: 'add', density: 0.75, size: 0.045, drift: 0.35, fall: 0.7, sway: 0.5, streak: 0, slant: 0, flicker: 1, box: [12, 6, 40] },
    zombie: { eyesEmissive: 2.0 },
  },
  {
    id: 'frozen', index: 6, name: 'FROZEN OUTSKIRTS', label: 'DISTRICT 6 · FROZEN OUTSKIRTS', levels: [26, 30], accent: 0xBFE6FF,
    sky: {
      zenith: 0x5C7EA4, upper: 0x9CB6D0, horizon: 0xD4E2EE, glow: 0xE8F0F6, stops: [1.0, 0.45, 0.12, 0.0], fogMix: 0.16,
      disc: { color: 0xFFFFFF, azimuthDeg: 30, elevationDeg: 8, edge: [0.9993, 0.9997], boost: 1.6, haloWide: 0.25, haloTight: 0.45, mottle: 0 },
      horizonWarm: 0.08, awayDarken: 0.92, cloud: { opacity: 0.35, cover: 0.1, drift: [0.006, 0.002] }, stars: { density: 0, gain: 0 },
      skyline: { mix: 0.6, dark: 0.7, cols: 28, lit: 0.25, litDensity: 0.015, litColor: 0xFFD8A0 },
    },
    fog: { color: 0x909A98, near: 38, farScale: 0.95, runupNear: 31 },
    sun: { color: 0xEEF4FF, intensity: 2.0, offset: [8, 10, -14], titleAzimuthDeg: 175 },
    hemi: { sky: 0xC4D6EA, ground: 0x8A949E, intensity: 1.1, title: 2.2 },
    exposure: 0.95,
    bloom: { strength: 0.55, radius: 0.4, threshold: RENDER.bloom.threshold },
    grade: { shadowTint: 0x24486E, shadowMix: 0.08, shadowLuma: 0.3, highlightTint: 0xEEF6FF, highlightMix: 0.06, highlightLuma: 0.7, saturation: 1.18, vignette: { strength: 0.3, a: 0.5, b: 1.4 } },
    // edge #E4E8EC → #D6D6CC (District 1's paint), round-5 integration (DISTRICTS.md §13): the 29 / 36 px backdrop beside a gate
    // takes in the far road's edge line, and the near-white paint pulled Frozen's panels and frames under the §4.3 floors
    road: { asphalt: 0x3E3C40, dash: 0xE0D07A, edge: 0xD6D6CC, curb: 0x8A9098, roughness: 0.8, puddles: 0.15, puddleRoughness: 0.32, pools: null },
    ground: { ground: 0xC0CCD8, shoulder: 0x6E7884, grass: 0xE4ECF4 },
    building: { color: 0x6E727A, roofSnow: 1, snowColor: 0xEEF4F8, litFraction: 0.1, windowColor: 0xFFD08A, windowEmissive: 1.6, darkFraction: 0.3, bounce: 0.3 },
    props: {
      barricade: { kind: 'barricade', weight: 0.6 }, sandbags: { kind: 'snowbank', weight: 1 }, car: { kind: 'frozenCar', weight: 1 },
      building: { kind: 'building', weight: 0.3, layout: { storeys: [1, 3], far: 0.25 } },
      tree: { kind: 'pine', weight: 1 }, rubble: { kind: 'rock', weight: 0.8, tint: [1.25, 1.3, 1.4] },
      lamppost: { kind: 'lamppost', weight: 1 }, smoke: { kind: 'smoke', weight: 1 },
    },
    lamps: { layout: 'mixed', lit: 'none', gain: 1 },
    beacon: { gain: 1, blinkRate: RENDER.env.lights.blinkRate, blinkDuty: RENDER.env.lights.blinkDuty },
    smoke: { bottom: 0x8A9098, top: 0x5A6068, emberColor: PALETTE.fx.flame, ember: 0.6, alpha: 0.7, glowBounce: 0.05, chance: 0.15, anchor: null, w: [5.5, 9.5], h: [16, 28] },
    // snow is unlit: gain 0.5 keeps a flake (linear 0.47) under the 0.82 value glyph and the 0.85 bloom threshold, ≈ 1.5 × the sunlit snowfield
    weather: { kind: 'snow', color: 0xF4F8FF, gain: 0.5, opacity: 0.85, blend: 'normal', density: 1, size: 0.075, drift: 0.15, fall: -1.1, sway: 0.8, streak: 0, slant: 0, flicker: 0.15, box: [12, 6, 34] },
    zombie: { eyesEmissive: 1.6 },
  },
  {
    id: 'blossom', index: 7, name: 'BLOSSOM VALLEY', label: 'DISTRICT 7 · BLOSSOM VALLEY', levels: [61, 65], accent: 0xFFB3C8,
    sky: {
      zenith: 0x1566D0, upper: 0x2486F0, horizon: 0x8CC6FC, glow: 0xE8F2FA, stops: [0.55, 0.17, 0.045, 0.0], fogMix: 0.06,
      disc: { color: 0xC4E2FF, azimuthDeg: 15, elevationDeg: 34, edge: [0.9988, 0.9995], boost: 1.4, haloWide: 0.3, haloTight: 0.4, mottle: 0 },
      horizonWarm: 0.3, awayDarken: 0.94, cloud: { opacity: 0.55, cover: 0.08, drift: [0.006, 0.002] }, stars: { density: 0, gain: 0 },
      skyline: { mix: 0.35, dark: 0.8, cols: 22, lit: 1.5, litDensity: 0, litColor: 0x88B4F4, shape: 'hills' },   // hills: the haze colour × litColor × lit = lilac
    },
    fog: { color: 0xD695AC, near: 64, nearLow: 50, farScale: 0.98, runupNear: 44, night: 0x281F38 },   // nearLow: near on Low (absent = near); night: the haze by night (absent = NIGHT.district's rule)
    sun: { color: 0xFFF0D8, intensity: 3.0, offset: [2.6, 11, -15.7], titleAzimuthDeg: 0 },   // no swing on the title: any other angle carries crown shadows over the side of the shadow box, which cuts them off in a straight line
    hemi: { sky: 0xD2E4F6, ground: 0xA4A888, intensity: 2.1, title: 2.1 },
    exposure: 1.0,
    bloom: { strength: 0.5, radius: 0.4, threshold: RENDER.bloom.threshold },
    grade: { shadowTint: 0x5A3A50, shadowMix: 0.06, shadowLuma: 0.3, highlightTint: 0xFFE8EC, highlightMix: 0.05, highlightLuma: 0.7, saturation: 1.14, vignette: { strength: 0.25, a: 0.5, b: 1.4 } },
    road: { asphalt: 0x323236, dash: 0xC4B990, edge: 0xB8B4AA, curb: 0x5E6250, roughness: 0.95, puddles: 0, puddleRoughness: 0.32, pools: null },
    ground: { ground: 0x78A044, shoulder: 0x55621A, grass: 0xE594AC, band: [6.4, 7.6] },   // moss verge out to 6.4 m: a green gate in a side lane has the verge behind it, never the meadow
    building: { color: 0x9A8272, roofSnow: 1, snowColor: 0xE8AEBE, litFraction: 0.05, windowColor: 0xFFE0B0, windowEmissive: 1.2, darkFraction: 0.3, bounce: 0.35 },
    props: {
      barricade: { kind: 'barricade', weight: 0.35, layout: { x: [4.95, 5.6], fence: 1 } }, sandbags: { kind: 'fence', weight: 1 }, car: { kind: 'car', weight: 0 },   // no cars: beside the road a trunk grows through the roof, behind the trees they hang over the grass (the shadow box ends at 14 m)
      building: { kind: 'building', weight: 0, layout: { far: 0 } }, tree: { kind: 'blossom', weight: 1.6 },
      rubble: { kind: 'flowers', weight: 1 }, lamppost: { kind: 'lamppost', weight: 0 }, smoke: { kind: 'smoke', weight: 0 },
    },
    lamps: { layout: 'mixed', lit: 'none', gain: 1 },
    beacon: { gain: 1, blinkRate: RENDER.env.lights.blinkRate, blinkDuty: RENDER.env.lights.blinkDuty },
    smoke: { bottom: 0xA09490, top: 0x6E6668, emberColor: PALETTE.fx.flame, ember: 0.6, alpha: 0.6, glowBounce: 0.05, chance: 0, anchor: null, w: [5.5, 9.5], h: [16, 28] },
    weather: { kind: 'petals', color: 0xFFA8C4, gain: 0.8, opacity: 0.95, blend: 'normal', density: 0.7, size: 0.13, drift: 0.7, fall: -0.6, sway: 1.4, streak: -1, slant: 0, flicker: 0.1, box: [12, 6, 34] },
    zombie: { eyesEmissive: 1.6 },
  },
  {
    id: 'tide', index: 8, name: 'LOW TIDE ROAD', label: 'DISTRICT 8 · LOW TIDE ROAD', levels: [66, 70], accent: 0x5FE0D0, wallAt: 655,   // the metre the army holds at in L68, in every try
    sky: {
      zenith: 0x1560C0, upper: 0x2E8CE0, horizon: 0x90D4F8, glow: 0x4C90A6, stops: [0.9, 0.08, 0.018, 0.008], fogMix: 0.015,   // glow = fog: a far lighthouse stays unseen until the haze lets it go
      disc: { color: 0xFFFFF2, azimuthDeg: 26, elevationDeg: 46, edge: [0.999, 0.9996], boost: 2.0, haloWide: 0.12, haloTight: 0.4, mottle: 0 },
      horizonWarm: 0, awayDarken: 0.92, cloud: { opacity: 0.4, cover: 0, drift: [0.01, 0.003] }, stars: { density: 0, gain: 0 },
      skyline: { mix: 0, dark: 1, cols: 0, lit: 0, litDensity: 0, litColor: 0xFFE0B0 },   // cols 0 = no skyline: open sea
    },
    fog: { color: 0x4C90A6, near: 76, farScale: 1.05, runupNear: 48 },
    sun: { color: 0xFFF2DC, intensity: 3.0, offset: [7, 15, -13], titleAzimuthDeg: 175 },
    hemi: { sky: 0xC4D8E4, ground: 0xB0B4A4, intensity: 1.3, title: 1.7 },
    exposure: 1.05,
    bloom: { strength: 0.5, radius: 0.4, threshold: RENDER.bloom.threshold },
    grade: { shadowTint: 0x1E5A66, shadowMix: 0.06, shadowLuma: 0.3, highlightTint: 0xFFF6E0, highlightMix: 0.05, highlightLuma: 0.7, saturation: 1.14, vignette: { strength: 0.3, a: 0.5, b: 1.4 } },
    road: { asphalt: 0x2E3137, dash: 0xE8D8A0, edge: 0xDCDCD6, curb: 0x9A968C, roughness: 0.8, puddles: 0, puddleRoughness: 0.3, pools: null },
    ground: { ground: 0x127A92, shoulder: 0x74706A, grass: 0xF0DCAC, band: [6.0, 7.0], rough: 0.85, wave: 1, wade: 0.45 },
    building: { color: 0x8A9490, roofSnow: 0, snowColor: 0xEEF4F8, litFraction: 0, windowColor: 0xFFE0B0, windowEmissive: 1.2, darkFraction: 0.5, bounce: 0.35 },
    props: {
      barricade: { kind: 'buoy', weight: 0.5 }, sandbags: { kind: 'reef', weight: 0.5 }, car: { kind: 'car', weight: 0.25, tint: [1.4, 1.4, 1.4], layout: { x: [8.3, 10.5], flipped: 0, onSide: 0, burnt: 0, sink: 0.55, lean: 0.3, keep: 2.5 } },
      building: { kind: 'building', weight: 0, layout: { far: 0 } }, tree: { kind: 'lighthouse', weight: 1, tint: [1.15, 1.15, 1.15] },
      rubble: { kind: 'boat', weight: 1, tint: [1.2, 1.2, 1.2] }, lamppost: { kind: 'lamppost', weight: 0.6, tint: [1.4, 1.45, 1.5] }, smoke: { kind: 'smoke', weight: 0 },
    },
    lamps: { layout: 'mixed', lit: 'none', gain: 1 },
    beacon: { gain: 1, blinkRate: 1.6, blinkDuty: [0.2, 0.7] },
    smoke: { bottom: 0x9AA8A8, top: 0x64706E, emberColor: PALETTE.fx.flame, ember: 0.6, alpha: 0.6, glowBounce: 0.05, chance: 0, anchor: null, w: [5.5, 9.5], h: [16, 28] },
    weather: { kind: 'dust', color: 0xF4FBF6, gain: 0.5, opacity: 0.35, blend: 'normal', density: 0.35, size: 0.05, drift: 1.6, fall: -0.1, sway: 0.4, streak: 0, slant: 0, flicker: 0.2, box: [12, 6, 30] },
    zombie: { eyesEmissive: 1.5 },
  },
]);

/** The district of campaign level L (1-based): DISTRICT_RULES.levelsPerDistrict levels each, twice round the first six,
 *  then every later place once (L61–70), then the six again by level number. Non-finite / < 1 → the first district. Returns the frozen DISTRICTS entry. */
export function districtForLevel(L) {
  const n = Number.isFinite(L) && L >= 1 ? Math.floor(L) : 1;
  const k = Math.floor((n - 1) / DISTRICT_RULES.levelsPerDistrict), f = DISTRICT_RULES.firstCount, past = k - 2 * f;   // past: 0 = L61–65
  return DISTRICTS[past >= 0 && past < DISTRICTS.length - f ? f + past : k % f];
}

/** The district of endless chunk D (1-based difficulty index): DISTRICT_RULES.endlessChunksPerDistrict chunks each,
 *  rotating 1 → 6 → 1. Non-finite / < 1 → the first district. Returns the frozen DISTRICTS entry. */
export function districtForChunk(D) {
  const n = Number.isFinite(D) && D >= 1 ? Math.floor(D) : 1;
  return DISTRICTS[Math.floor((n - 1) / DISTRICT_RULES.endlessChunksPerDistrict) % DISTRICT_RULES.firstCount];
}

// ==== MUSIC ==================================================================================
// GDD §13 music + audio graph; ARCHITECTURE §6.13 / §8.8 / §11.
// The music is DATA for audio.js's live scheduler (never a pre-rendered buffer):
//   • 120 BPM, 8 bars of 16 steps (16th notes) = 128 steps per loop, 125 ms per step at rate 1.
//   • `chords[bar]` = pad voicing (MIDI); `bassRoots[bar]` = bass root (MIDI).
//   • drum patterns: 16 velocities (0 = rest, 0..1 = hit) per bar; `barMap[bar]` picks the variant.
//   • `patterns.bass.steps`: degree per step — 0 rest, 1 root, 5 fifth (+7 semitones), 8 octave (+12).
//   • `patterns.lead.steps`: 2-bar phrases (32 entries, MIDI note or 0 = rest); `groupMap[g]` picks
//     the phrase for 2-bar group g (bars 2g, 2g+1); every note is held `gateSteps` steps.
//   • `modes[mode]`: which instruments play. drums: 'full' | 'half' (pattern set); bass/lead/drone: on/off;
//     bassOctave: semitone offset for the bass; pad: gain multiplier (absent = off).
//   • `instruments`: one synth recipe per voice, same Layer vocabulary as AUDIO_CUES (src, f, ms, filter, gain,
//     attackMs/releaseMs envelopes; kick: fStart → f over pitchMs; pad: `voices` detuned copies; drone: slow lfo).
export const MUSIC = deepFreeze({
  bpm: 120, bars: 8, stepsPerBar: 16,
  lookaheadMs: 100, schedulerMs: 25,                           // scheduler from setInterval(25) with 100 ms lookahead
  // dB. Round 2 (AUD-5): −6 dB from the round-1 −6 / −10 / −8 to offset the bus compressor's automatic makeup gain,
  // which grows by ≈ +7 dB once the knee is 6 dB instead of Chrome's 30 dB default (the gameplay bed stays ≈ −22 dBFS).
  // reward (round 3, AUD-10; GDD §13): the post-compressor reward bus (cue bus 'reward': pass_up, hup) — it skips the bus compressor
  // and meets the compressed bed at the limiter, so the gate-pass reward keeps its level over the gunfire (≥ 6 dB over the 1 s bed).
  // Round 4: the reward bus also carries the J5 flip and the J13 weapon stings (lead decision 1a). The faders are linear in amplitude
  // (lead decision 2: sound / music 50 = −6 dB, was −12 with the squared law), so music −14 → −15.94 dB (= −14 + 20·log10(0.64 / 0.8)):
  // at the default music fader 80 the music bus sits exactly where the squared law had it, and the default mix is unchanged.
  buses: { sfx: -12, gun: -16, music: -15.94, reward: -7 },
  // rewardLift (round 5, lead decision on r4-audio needsOtherGroup 1b; GDD §13): the reward bus follows the sound fader, but while the music
  // fader is higher it is lifted toward the music fader by at most maxDb. At sound 50 / music 80 the bed is mostly music and the gate-pass
  // reward rose only 3.9 dB over it (median; 4.5 at 50 / 70); with the lift the reward sits where sound 80 would put it. Sound 0 stays
  // silent, and sound ≥ music (the defaults, 100 / 70 since round 5) is unchanged.
  rewardLift: { maxDb: 6 },
  gunVoices: 12,                                               // gun bus voice limiter (per second)
  compressor: { threshold: -18, knee: 6, ratio: 6, attack: 0.003, release: 0.12 },   // knee: dB (round 2; Chrome's default 30 dB made it ≈ 1.1:1)
  // Safety limiter after the compressor (round 2, AUD-5): a second DynamicsCompressor (threshold −1 dB, knee 0, 20:1, 1 ms / 50 ms)
  // then a WaveShaper soft clip — identity up to |x| = clip.linear, then a tanh shoulder approaching clip.ceiling, so the
  // destination never receives a sample ≥ 0 dBFS (inputs beyond ±1 sit at the curve's end value, < clip.ceiling).
  limiter: { threshold: -1, knee: 0, ratio: 20, attack: 0.001, release: 0.05, clip: { linear: 0.8, ceiling: 0.985 } },
  // [dB, seconds]; pause ducks immediately and holds. bossDead (round 2, AUD-13): the music sits −10 dB under the
  // roar + fanfare for 2 s, then the loop fades out ('none' over fadeMs) instead of returning at full level.
  // endless (1.8.0): there the run goes on. [s after the death (theatre clock; the fanfare is over by then), time constant of the swell]:
  // from the next beat on the run's own loop plays, coming up out of the dip.
  // gunOnReward (round 2, AUD-10): the GUN bus dips −9 dB for 0.45 s on gate:pass / weapon:start / gate:flip.
  // bedOnReward (round 3, AUD-10, new): the whole compressed bed (after the compressor: sfx + gun + music) dips under a positive
  // gate pass's reward bus, so the arpeggio and the hup chorus are not masked by the gunfire. Round 4: the J5 flip and the J13 stings
  // dip the bed too. rewardStack (round 4, new): a reward-bus moment (positive gate pass, flip, sting) starting less than 0.45 s after
  // another plays −5 dB (a crate's sting on a ×-gate chorus summed to −0.8 dBFS, into the soft clip).
  duck: { gate: [-6, 0.8], bossDead: [-10, 2.0], endless: [2.4, 0.5], gunOnReward: [-9, 0.45], bedOnReward: [-4, 0.35], rewardStack: [-5, 0.45], pause: -12,
          attackS: 0.03, releaseS: 0.18 },                     // extra: setTargetAtTime constants of a timed duck
  rate: { base: 0.6, perScale: 0.4 },                          // playback rate = 0.6 + 0.4·timeScale
  pan: { perX: 0.15, maxPan: 0.6, attenDbAt40m: -6,            // pan = clamp(x·0.15, ±0.6); −6 dB at |z| = 40 m
         attenRefM: 40, attenMaxRatio: 2 },                    // extra: the reference distance of attenDbAt40m; attenuation stops at 2× it (−12 dB)
  // extra (audio.js engine caps; floods beyond them are dropped and counted in ctx.debug.dropped.audio): cue queue capacity,
  // cues started per update, tracked live voices, identical cues started from one frame (a 10-soldier spit plays 4 `ugh`s)
  // Round 2 (AUD-6): maxPerFrame 4 → 2, and the extra same-frame copy is decorrelated (started dupOffsetMs later, pitch
  // ± dupJitter from ctx.rngFx) so two identical cues never sum phase-coherently (+6 dB). Cues that coalesce never get here.
  // Round 4 (first-use frames, r3-verify §5): a cue played with delayMs ≥ deferMinMs (the fanfare after a boss's burst,
  // his roar in the entrance, his stomp landings) waits in a deferCapacity-entry table and is built deferLeadMs before its start time instead of in the
  // triggering frame (1.8.0: it waits on the theatre clock, so a pause holds it); released WaveShapers are pooled, at most
  // shaperPool per drive.
  queue: { capacity: 64, startsPerUpdate: 24, liveCapacity: 192, maxPerFrame: 2, dupOffsetMs: [5, 15], dupJitter: 0.05,
           deferMinMs: 200, deferLeadMs: 150, deferCapacity: 8, shaperPool: 8 },
  // extra (round 4): first-use warm-up right after the graph (boot, behind the bar): requestIdleCallback slices (at least one item each,
  // more while > idleMinMs of the idle period is left; timeoutMs = the idle-callback deadline; timerMs = the fallback timer without
  // requestIdleCallback) build each oscillator type once and dry-build every AUDIO_CUES recipe into an unconnected sink.
  warm: { idleMinMs: 2, timeoutMs: 200, timerMs: 16 },
  // extra (round 5): pre-rendered instances (AUDIO_CUES[*].prerender, instruments.pad.prerender) are rendered as warm-up items after the dry
  // builds; a play uses a buffer rendered at a pitch within ±pitchTol of its own (playbackRate = the ratio); renders run tailMs past the
  // last layer's end.
  prerender: { pitchTol: 0.1, tailMs: 30 },
  visibilityResumeMs: 500,                                     // extra: ARCH §6.13 "if the state is not running within 500 ms" → needsGesture
  scheduler: { catchUpS: 0.25, maxStepsPerTick: 32 },          // extra: a scheduler further behind than catchUpS skips ahead; loop guard per pass
  startDelayS: 0.06,                                           // extra: the first step of a freshly started loop is placed this far ahead
  // Mode switches (round 2, AUD-12): between two playing modes the switch lands on the next beat (beatSteps 16ths);
  // level:start / boss:fight / the title restart the loop at bar 0 behind a crossfadeMs dip of the music fade gain.
  modeSwitch: { beatSteps: 4, crossfadeMs: 120 },
  paramSmoothS: 0.02,                                          // extra: setTargetAtTime constant for volume / mute / rate changes (ARCH §6.13 rate 0.02)
  coinLadderMs: 500,                                           // coin cue: +1 semitone per coin within 500 ms
  noise: { seconds: 1, band: { f: 1200, q: 0.7 } },            // the three pre-rendered 1 s buffers: white, brown, band-passed (1.2 kHz, Q 0.7)
  fadeMs: 400,                                                 // mode crossfade
  key: 'A minor',
  chords: [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62], [57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62]],   // Am F C G | Am F C G (close voicings)
  bassRoots: [45, 41, 48, 43, 45, 41, 48, 43],                 // A2 F2 C3 G2 (boss mode: bassOctave −12)
  patterns: {
    kick: {
      full: [[1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0], [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0]],
      half: [[1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0]],
    },
    snare: {
      full: [[0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0.4]],
      half: [[0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0]],
    },
    hat: {
      full: [[0.9, 0.3, 0.6, 0.3, 0.9, 0.3, 0.6, 0.3, 0.9, 0.3, 0.6, 0.3, 0.9, 0.3, 0.6, 0.5]],
      half: [[0.8, 0, 0.4, 0, 0.8, 0, 0.4, 0, 0.8, 0, 0.4, 0, 0.8, 0, 0.4, 0]],
    },
    barMap: { full: [0, 0, 0, 1, 0, 0, 0, 1], half: [0, 0, 0, 0, 0, 0, 0, 0] },   // variant index per bar (clamped to the set's length)
    bass: {
      steps: [[1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 8, 0, 0, 5, 0], [1, 0, 1, 0, 1, 0, 1, 0, 8, 0, 5, 0, 1, 0, 8, 5]],
      barMap: [0, 0, 0, 1, 0, 0, 0, 1],
    },
    lead: {
      steps: [
        [76, 0, 0, 72, 0, 0, 74, 0, 0, 0, 69, 0, 0, 0, 0, 0,  74, 0, 0, 72, 0, 0, 69, 0, 0, 0, 67, 0, 0, 0, 0, 0],   // E5 C5 D5 A4 | D5 C5 A4 G4
        [79, 0, 0, 76, 0, 0, 74, 0, 0, 0, 72, 0, 0, 0, 0, 0,  76, 0, 0, 74, 0, 0, 72, 0, 0, 0, 69, 0, 0, 0, 0, 0],   // G5 E5 D5 C5 | E5 D5 C5 A4
      ],
      groupMap: [0, 0, 1, 1],
      gateSteps: 3,
    },
  },
  instruments: {
    kick:  { src: 'sine', f: 50, fStart: 150, pitchMs: 30, ms: 120, gain: 0.9,                                           // "kick sine 50 Hz 120 ms"
             click: { src: 'noise', ms: 2, filter: { type: 'highpass', f: 2000 }, gain: 0.2 } },                         // + 2 ms click: audible on phone speakers (round 2, AUD-11)
    snare: { src: 'noise', ms: 100, filter: { type: 'bandpass', f: 1800, q: 0.8 }, gain: 0.5, tone: { src: 'triangle', f: 190, ms: 60, gain: 0.3 } },   // "snare noise 100 ms"
    hat:   { src: 'noise', ms: 30, filter: { type: 'highpass', f: 6500 }, gain: 0.25 },                                   // "hats noise 30 ms 16ths"
    bass:  { src: 'square', filter: { type: 'lowpass', f: 480, q: 1 }, gain: 0.3, attackMs: 3, releaseMs: 40, gateSteps: 1 },   // "bass square 16th pattern"
    lead:  { src: 'triangle', filter: { type: 'lowpass', f: 2400 }, gain: 0.28, attackMs: 8, releaseMs: 120 },           // "lead triangle 4-note motif"
    // pad.prerender (round 5, r4-audio needsOtherGroup 1a): each distinct chord (3 notes × 2 voices × oscillator → low-pass → envelope, a bar's
    // hold + release at rate 1) is rendered once; a downbeat then plays one buffer source + envelope gain (2 nodes instead of 18) at the
    // music rate. Same notes, filter and envelope, so the same sound; until the render is done the notes are built live.
    pad:   { src: 'triangle', voices: 2, detuneCents: 6, filter: { type: 'lowpass', f: 1200 }, gain: 0.22, attackMs: 350, releaseMs: 500, prerender: true },
    drone: { src: 'sawtooth', note: 33, filter: { type: 'lowpass', f: 220 }, gain: 0.25, lfo: { f: 0.25, depth: 0.1 } },   // A1 low drone (boss)
    // 1.4.0 low brass (hold): the bar chord's root + fifth `octave` down, held a bar; a swell bar: gain × swell, attack swellMs
    brass: { src: 'sawtooth', voices: 2, detuneCents: 8, octave: -12, filter: { type: 'lowpass', f: 650, q: 0.9 }, gain: 0.2,
             attackMs: 180, releaseMs: 450, swell: 1.8, swellMs: 1200 },
  },
  modes: {
    none:  {},
    menu:  { pad: 1.0 },                                                   // no drums, pad only
    level: { drums: 'full', bass: true, lead: true, pad: 0.6 },            // full
    runup: { drums: 'full' },                                              // drums only
    boss:  { drums: 'half', bass: true, bassOctave: -12, lead: true, drone: true },   // half-time, bass −1 octave, low drone
    hold:  { drums: 'full', bass: true, bassOctave: -12, brass: 1, pad: 0.35 },          // 1.4.0: drums + low brass
  },
});

// ==== JUICE ==================================================================================
// GDD §5 (count ticker), §12 (J-table), §3.1, §14 (UI timings); ARCHITECTURE §6.12 / §8.8. Seconds unless
// the key says Ms/Px. `ui` (extra) collects every UI timing from GDD §14 / ARCH §10.3 so ui.js holds no literals.
export const JUICE = deepFreeze({
  trauma: { gatePass: 0.15, brute: 0.35, rocket: 0.3, bossSlam: 0.35, bossPhase: 0.25, bossDeath: 0.8,
    bossLand: 0.6 },                                                       // 1.8.0: the boss lands on his fists (his entrance)
  shake: { x: 0.35, y: 0.25, rollDeg: 2, decay: 1.2, clamp: 0.3 },       // shake = T², decay 1.2/s, offset (0.35·n, 0.25·n), roll 2°, clamp 0.3 m
  slowmo: { bossDeath: [0.25, 1.2], nearMiss: [0.85, 0.1], squadDead: [0.25, 0.6],   // [scale, seconds]
            // round 7 (r7, teaching:3): the FIRST time each boss-attack lesson shows ('dodge.slam', 'dodge.acid' … — once ever),
            // time slows to [0] for the attack's telegraph / [0] + [1] s (fx.slowmo counts unscaled seconds), so the 0.8 s slam
            // telegraph reads for ≈ 2.5 s on the player's first boss; no hard pause (a resume tap would fight the steering drag)
            bossTutorial: [0.35, 0.25],
            // r7 (teaching:0, lead decision): the first time ever a core gate lesson ('red', 'single', 'div') is on screen, a
            // brief dip to [0] for [1] s of real time, so the caption is read while its gate is still far away
            lesson: [0.45, 1.2] },
  nearMissRadius: 1.5,                                                    // J20: zombie dies within 1.5 m of the squad
  // round 7 (r7 "9999" numbers): 5 quads per floater / damage number (was 4) — a "−1234" loss and a "+1234" burst keep their sign,
  // and a single hit above 9999 reads "9999+" instead of a clamped "9999" (floaterQuads = floaters × 5, numberQuads = damageNumbers × 5)
  caps: { floaters: 24, floaterQuads: 120, damageNumbers: 32, numberQuads: 160, labelQuads: 6, badgeQuads: 3, shards: 96,
          decals: 24,   // (round 5c, lead) was 12: an endless mini-boss fight (slam rings, spit arcs, lane highlight, boss shield ring) overflowed it
                        // 16× in one run ("dropped: fx.decals 16"), which can hide an attack telegraph; still ONE instanced draw
          coinFlights: 48, iconFlights: 4,
          voicedShotsPerSec: 12, tickCoalesceMs: 40, particlesPerMesh: 512,     // particlesPerMesh = QUALITY_TIERS.high.particles / 2 (extra)
          bossNumbers: 6 },   // extra (round-2 FX-12): live damage numbers per tracked target (boss / brute) = 2 columns × damageNumber.bossSlots rows; a new one retires its slot's occupant
  bursts: { hitSpark: 4, gateSpark: 3, max: 12, flip: 16, rocket: 30, splat: 10, bossDeath: 200, coinFountain: 60 },
  // 1.8.0 goo (fx.js; counts are blobs, each = 2 quads of the particle pool; [High, Medium, Low] where the level matters)
  goo: {
    gravity: 17, size: 0.3, restS: 0.8,        // m/s²; a middling blob (m; a burst has a few twice as big and many half as big); s a blob lies on the road
    kill: 5, bite: 2, brute: 14,               // of a zombie that is shot, one that dies biting, a Brute
    bossHitS: 0.08, bossSpark: 0.6,            // under fire a boss loses a drop at most every bossHitS s; the size of a hit's one spark over a zombie's
    perFrame: [48, 30, 16],                    // all kills of one frame together: when 30 die at once the first ones splash most
    helmets: [14, 10, 6],                      // helmets that fly off soldiers in one frame
    puddleGapS: 0.35, puddleS: 4.5,            // a kill leaves a puddle at most every puddleGapS s; how long one stays (fx.splat: the same)
    decals: [12, 9, 7],                        // puddles and cracks on the road at once (telegraphs keep their own places)
    lod: [1, 0.7, 0.42],                       // share of the blobs, dust and bits of the bosses' effects
    cover: [[0.54, 0.8], [0.48, 1]],           // brightness and saturation of puddles and cracks: High / Medium (tone mapped after they are drawn), Low
    twinFlash: 0.35,                           // white flash when the first of two bosses bursts (the last one: flashes.bossBurst)
    twinLens: 0.5,                             // his blob on the lens stays and slides this × as long and as far as the last one's two
    bossPuddleS: 9, burstWaitS: 2,             // his last puddle outlasts the results' fade; a death without its burst celebrates after this (s, real)
  },
  shatter: { shards: 24, seconds: 0.4 },                                  // J7 panel shatter
  bolt: { parts: 5, jag: 0.24, seconds: 0.13, thick: 0.07, peak: 5 },     // 1.8.0 a flash of lightning (fx.bolt): straight pieces, how far their joints stray (share of its length), thickness (m), brightness of its colour (HDR)
  // "−1" floaters; deaths within mergeMs merge into one "−k" (1.8.0: 300 → 500 ms, the next one lifts it a line), so a wave's bites
  // read as one "−6". Round 7 (r7 teaching:1): a loss "−k" beside the count label is lossScale × its old size (lossScaleBig once k ≥ lossBigFrom)
  floater: { rise: 1.2, life: 0.7, size: 0.6, mergeMs: 500, lossScale: 1.2, lossScaleBig: 1.5, lossBigFrom: 3 },
  damageNumber: { mergeSeconds: 0.12,                                     // extra: brute / boss hits within 0.12 s add up (GDD §6.1)
                  // extra (round-2 FX-12): boss numbers read at 10–12 m (× bossScale glyph size); tracked-target numbers fill a slot grid of
                  // 2 columns (inner edges ±bossSide m from the target) × bossSlots rows, rise bossRise m (less than the row gap).
                  // Round-3 FTUE: bossSide 0.12 → 0.3 — a 0.24 m gap is a third of the 0.72 m boss glyph, narrower than one digit, so
                  // a row's two numbers read as one ("110" + "48" = "11048"); 0.6 m ≈ 0.8 em keeps them apart
                  // Round 4 (r3-ftue residual 4): on the BOSS itself only bossRows rows per side (≤ 2 × bossRows live) and one merged number per
                  // floater.life / (2 × bossRows) s at least, so a slot's number has faded before the slot comes round again; brutes keep bossSlots rows
                  bossScale: 1.35, bossSide: 0.3, bossRise: 0.25, bossSlots: 3, bossRows: 2,
                  // 1.8.0: a boss's numbers stand beside his shoulders (inner edge `shoulder` m from his middle, at height shoulderY) and drift
                  // outwards by `drift` m, so his face, his core and his bright plates stay free; fx keeps them on the screen of a narrow phone
                  shoulder: 3.2, shoulderY: 5.2, drift: 0.6 },
  gateBurst: { risePx: 40, life: 0.7 },                                   // GDD §5 "+17" burst at the label
  coinFlight: { seconds: 0.4, punch: 1.2 },                               // J19
  gameOverDesat: 0.8,                                                     // J18 desaturate time
  label: { tweenMax: 0.6, tweenPer: 0.08, tickMs: 20, punchUp: 1.4, punchDown: 0.8, flashUp: 0.2, flashDown: 0.3, multShow: 0.3, spring: 0.25,
           gain: 0.82,     // GDD §5; gain (extra) = linear white of the count label, just under RENDER.bloom.threshold 0.85 so the bloom never swallows its 3 px outline
           plateAlpha: 0.45, platePad: 0.15,     // extra (round-2 FX-10): dark rounded plate (PALETTE.glyph.outline) behind the digits at this alpha, padded platePad em
           pale: [0.8, 2, 0.1, 0.45] },          // 1.8.0: it loses this share while a dead boss's head is behind it (± so many px at its edge); s until it is that pale, s until it is back
  // ms patterns (navigator.vibrate); round 7 (r7 teaching:1): loss 15 → 25 ms — a bite is felt, not just counted
  haptics: { max: 20, flip: 30, step: 25, passUp: 40, passDown: [30, 30, 30], loss: 25, brute: 50, crate: 20, powerup: 30, bossIntro: 80, bossPhase: 60,
             bossDeath: [60, 40, 120], star: 20, gameover: 100, rocket: 30, rail: 60, spit: 15, complete: 20 },
  // extra: J15/J16/J21/J5/J8 screen flashes; 1.8.0: bossBeat / bossBurst = how strong J15's / J16's is (one sees what flies). Round 7 (r7 teaching:1, the tester's "zombie threat not obvious"): a bite or spit loss
  // pulses the red edge vignette for biteVignette s at alpha min(1, biteVignetteAlpha + biteVignetteAlphaPer·(k − 1)) (k = losses
  // within biteVignetteSum s, 1.8.0: not the "−k", which adds up longer and would drown the picture in red; × the vignette's own edge
  // alpha), at most once per biteVignetteGap s (real time); reduced motion keeps it (it is not motion)
  flashes: { bossPhase: 0.1, bossBeat: 0.33, bossDeath: 0.15, bossBurst: 0.4, rail: 0.08, reducedDimMs: 150, negVignette: 0.2, chewVignette: 0.25,
             biteVignette: 0.22, biteVignetteGap: 0.35, biteVignetteSum: 0.3, biteVignetteAlpha: 0.35, biteVignetteAlphaPer: 0.1 },
  // round 7 (r7 brute look; the tester called the brute "Hulk slam"): the brute's telegraph is its own ground mark — an amber
  // (PALETTE.fx.brute) frontal swipe arc facing the squad, sized to its real reach (the soldiers its 0.9 m body and the row behind
  // it touch at the formation front: outer radius reachM, inner innerM, half-angle arcHalfDeg), not the boss's red slam ring
  telegraph: { bruteReachM: 1.7, bruteInnerM: 0.55, bruteArcHalfDeg: 68 },
  powerup: { edgeGlow: 0.3, pillBlinkHz: 2, pillBlinkLast: 2 },           // extra: J13 / J14
  fovKick: { rocket: 4, seconds: 0.25 },                                  // extra: J21 FOV kick +4°
  // 1.4.0: 'fx:burst' presets (particle kind, count, speed ×, FX colour name) and 'fx:decal' kinds (arrow = the chevron stripe)
  kinds: {
    burst: { kill: { kind: 'goo', n: 3, speed: 0.8 }, climb: { kind: 'dust', n: 6, speed: 1 }, wallHit: { kind: 'dust', n: 4, speed: 0.7 },
             breach: { kind: 'dust', n: 14, speed: 1.4 }, repair: { kind: 'gold', n: 12, speed: 0.9 }, blast: { kind: 'spark', n: 30, speed: 2.2, color: 'rocket' } },
    decal: { ring: 'ring', arc: 'arc', arrow: 'lane' },
  },
  // 1.4.0: fx coalesces 'crowd:kills' — flushHz goo bursts of perKill blobs per kill (≤ cap), a coin flight every coinEvery s
  crowdKills: { flushHz: 10, perKill: 2, cap: 12, coinEvery: 0.5 },
  ui: {                                                                   // extra: GDD §14 / ARCH §10.3 timings
    screenFadeMs: 160, hudHz: 10, debugHz: 4,
    resizeDebounceMs: 120,   // CORE-10: resize / orientation burst → render.resize at once (leading edge) and again this long after the last event (GDD §14)
    coinTweenMs: 300, countUpPerSec: 30, purchaseFlashMs: 300,
    bossBarInMs: 400, bossBarOutMs: 1500,
    // Hint timings are THEATRE seconds (ui._tclock: the frame step, paused time excluded). Round 7 (r7, teaching:0): a hint
    // stays max(hintSeconds, hintBaseSeconds + hintPerWordSeconds × its words) s, at most hintMaxSeconds (the 9-word red
    // lesson 3.7 s) — 2.5 s flat was too short once real-time play arrives (WP-A) and the pill was cut to 1.5 s in bursts
    hintSeconds: 3.0, hintHandPx: 64,
    hintPerWordSeconds: 0.3, hintBaseSeconds: 1.0, hintMaxSeconds: 5.5,
    // round-2 UI-18: the hint is a compact pill bottom-anchored at safe-bottom + hintBottomPx (design px × --ui) under the
    // squad, max-width hintMaxWidthPct % of the safe box, panel alpha hintAlpha (hintY, the band over the horizon, is retired).
    // r7 (teaching:0 D): alpha 0.72 → 0.86, so the bigger text reads over a bright road
    hintBottomPx: 28, hintMaxWidthPct: 86, hintAlpha: 0.86,
    hintQueueMax: 3,                                                       // UI-25: hints queued behind the one on screen (de-duplicated by id); r7: 2 → 3
    // round-3 FTUE: a hint with another one waiting yields after this (s), so L1's back-to-back lessons stay on their beat;
    // r7 (teaching:0): 1.5 → 2.5 — a burst no longer cuts a lesson before it can be read
    hintMinSeconds: 2.5,
    hintQueueMaxAgeS: 10,                                                  // UI-25: a hint waiting longer than this is dropped (r7: was the ui literal 6)
    // r7 (teaching:0 F): a hint is marked done in the save only after this long ON SCREEN (it was marked when it appeared,
    // so a caption cut at once or shown behind a menu was never seen again); a shorter showing re-queues or waits for a later run
    hintMarkSeconds: 1.5,
    // (new) r7 final fix (lead decision 5, the tester's idle L1 — S2): ...and only when the player gave trusted input (a touch or
    // drag, a click, a key, a gamepad stick or button) within this many real seconds (engine.inputIdleS); a once-ever lesson an
    // unattended screen showed stays unread and comes back next time. Also the boss name card's first-time hold and the
    // pickup lesson a NEW card stood in for (level._onItemPickup)
    hintIdleS: 20,
    // r7 (teaching:0 B): a subject-bound hint (the red / single / ÷ gate it explains, the crate) stays until its subject
    // is resolved (level emits hint:release), at most this long; a priority hint (a boss attack's lesson) cuts a normal one
    // to hintCutSeconds, and the cut one comes back first if it was on screen less than hintMarkSeconds
    hintHoldMaxSeconds: 12, hintCutSeconds: 0.15,
    hintHoldPadSeconds: 0.6,                                               // r7 (teaching:3): an attack lesson is held for its telegraph + this
    crateHintHoldSeconds: 6,                                               // r7 (teaching:0 B): "GRAB THE CRATE" holds until a crate opens, at most this long
    // r7 (teaching:5): the NEW card (#newcard) at a special's or gate rule's first encounter — before the choice — shows this
    // long (theatre s), at most newCardQueueMax waiting; it never shows under the boss bar or over the district banner (it waits)
    newCardSeconds: 3.5, newCardQueueMax: 2,
    bossPhaseLabelSeconds: 1.5,                                            // r7 (teaching:3): "PHASE 2" in place of the boss bar's name this long
    confirmMinS: 0.6,                                                      // UI-20: RESET SAVE ignores confirming taps this long after arming (no double-tap wipe)
    starStagger: 0.25, starScaleFrom: 3,
    confirmResetSeconds: 3, errorAutoHideSeconds: 6,
    refBox: [390, 844], uiScaleClamp: [0.85, 1.25],
    skullPulseHz: 1,
    // round 7 (r7, flow-coins:2): a state change's screen shows from the click / key task that caused it, else at the next
    // frame, else after pendingScreenFallbackMs even when animation frames are starved (a busy or stalled no-GPU box)
    pendingScreenFallbackMs: 250,
    // r7 (flow-coins:2): a trusted pointer click whose press predates the paint of the screen it lands on was aimed at the
    // previous one (a second NEXT, a late results HOME on the HUD pause button) and is ignored; the paint is the end of the
    // frame that renders the switch, or staleClickMaxMs after the switch at the latest (a stall must never eat clicks)
    staleClickMaxMs: 2000,
    // r7 fix (flow-coins:0 / :2): the HUD pause and FIRE buttons of a new run (not a resume) ignore pointer presses until this
    // long (ms) after the HUD painted — the results HOME icon sits where the HUD pause button appears, and a HOME press 0.73 s
    // into the next level (aimed at the results the player was leaving) paused it. Esc / P / Space are not affected
    hudArmMs: 1000,
    // r7 (flow-coins:6): the coin tweens and the results theatre run on real time, one frame's step clamped to this (s) — not
    // the 50 ms-clamped frame dt, which stretched the 1.5 s J17 count-up to 5–30 s on a 1–4 fps box
    realDtMax: 0.25,
    // r7 (controls:3): Space / gamepad A with no weapon stored shows the empty FIRE slot this long (ms), so the player
    // learns where weapons go and what the key does
    fireEmptyMs: 900,
  },
});

// ==== r8 TYPE REGIONS (1.4.0) ===============================================================
// One export per region and owner, >= 3 comment lines apart. *_TEXT { hints, strings, codex: { sections, cards, entries,
// titles, unlock, legacy } } and *_AUDIO (cues), every key optional, reach HINTS, STRINGS, CODEX, AUDIO_CUES by spread
// lines; base keys win (check-codex reports a shadowed key).
//
// ---- LEVEL_TYPES + LEVEL_ROTATION + helpers (P1T) ----
// The type keys (PLAN campaign; D2, D16, D21, D34, D35): base picks the generator and ModeSystem, night the (runtime) modifier;
// debut = its first level (softeners, first meeting); assist: 'soldiers' at the start or 'kits' for the mode; runShare = the
// run's part of a failed run's fraction; enabled = the stage flag (P8): a disabled base plays standard keeping its night, a combo
// its base by day unless combos. First played at a frontier ≥ debut + meetAfter = a first meeting until the first clear.
// 1.5.0 (P4 balance): ★★★ at 0.85 of a chase's target (no skilled bot reached 0.9 from L37) and 0.9 of an escort's survivors
// (one lost of 14-18; the design bot took 3★ on 24 of 35 at 0.85).
// offKey: what a combo's slot plays while the combo is off (1.5.0: L53 / L58 stay NIGHT; a night horde keeps its horde base).
// retypeRewardSkip: re-typed levels whose first new-type clear pays the replay rate ([] unless the owner asks).
export const LEVEL_TYPES = deepFreeze({
  standard: { base: 'standard', night: false, debut: 1, color: PALETTE.ui.primary, badge: '', bonusMult: 1, enabled: true, assist: 'soldiers' },
  horde: { base: 'horde', night: false, debut: 4, color: 0xFF7A2F, badge: 'planks', bonusMult: 1.25, enabled: true, assist: 'kits', starThree: 0.9, runShare: 0.4 },
  night: { base: 'standard', night: true, debut: 7, color: 0x6E5CF0, badge: 'crescent', bonusMult: 1.1, enabled: true, assist: 'soldiers' },
  // 1.5.0 (their slots played standard / night / horde in 1.4.0; the night combos wait for 1.5.1)
  chase: { base: 'chase', night: false, debut: 12, color: 0x2FB8FF, badge: 'chevrons', bonusMult: 1.15, enabled: true, assist: 'charges', starThree: 0.85 },
  escort: { base: 'escort', night: false, debut: 18, color: 0x3FD07A, badge: 'truck', bonusMult: 1.15, enabled: true, assist: 'plates', starThree: 0.9 },
  nightHorde: { base: 'horde', night: true, debut: 47, color: 0xFF7A2F, badge: 'planks', bonusMult: 1.3, enabled: false, assist: 'kits', starThree: 0.9, runShare: 0.4 },
  nightChase: { base: 'chase', night: true, debut: 53, color: 0x2FB8FF, badge: 'chevrons', bonusMult: 1.2, enabled: false, assist: 'charges', starThree: 0.85, offKey: 'night' },
  nightEscort: { base: 'escort', night: true, debut: 58, color: 0x3FD07A, badge: 'truck', bonusMult: 1.2, enabled: false, assist: 'plates', starThree: 0.9, offKey: 'night' },
  combos: false, meetAfter: 5, retypeRewardSkip: [],
});
// The map: a code per district slot, cycle 1 (L1–30) and 2 (L31–60); from cycle k ≥ 3 district d takes slots 2–4 of cycle 2's
// ((d − 1 + k − 2) mod 6) + 1 (night on nightSlot when it has none) and its finale is N in nightFinales, S elsewhere. A leading N
// is the night modifier.
export const LEVEL_ROTATION = deepFreeze({
  cycle1: [['S', 'S', 'S', 'H', 'S'], ['S', 'N', 'S', 'H', 'S'], ['S', 'C', 'H', 'N', 'S'], ['S', 'N', 'E', 'H', 'S'], ['S', 'C', 'H', 'E', 'S'], ['S', 'C', 'E', 'H', 'S']],
  cycle2: [['S', 'H', 'C', 'E', 'S'], ['S', 'C', 'N', 'H', 'S'], ['S', 'E', 'H', 'C', 'N'], ['S', 'NH', 'E', 'C', 'S'], ['S', 'H', 'NC', 'E', 'S'], ['S', 'C', 'NE', 'H', 'N']],
  nightSlot: 3, nightFinales: [3, 6],
  codes: { S: 'standard', H: 'horde', C: 'chase', E: 'escort' },
});
const COMBO_OF = { horde: 'nightHorde', chase: 'nightChase', escort: 'nightEscort' };
const TYPE_MEMO = new Map();
/** The map's code of campaign level n (LEVEL_ROTATION). */
function rotationCode(n) {
  const R = LEVEL_ROTATION, per = R.cycle1[0].length, nd = R.cycle1.length;
  const slot = (n - 1) % per, d = Math.floor((n - 1) / per) % nd, k = Math.floor((n - 1) / (per * nd)) + 1;
  if (k <= 2) return (k === 1 ? R.cycle1 : R.cycle2)[d][slot];
  if (slot === 0) return 'S';
  if (slot === per - 1) return R.nightFinales.indexOf(d + 1) !== -1 ? 'N' : 'S';
  const pat = R.cycle2[(d + k - 2) % nd];
  let night = false;
  for (let i = 1; i < per - 1; i++) if (pat[i].charAt(0) === 'N') night = true;
  return !night && slot === R.nightSlot - 1 ? (pat[slot] === 'S' ? 'N' : 'N' + pat[slot]) : pat[slot];
}
/** A key's stage flag: on[key] (tools: --typesOn) or LEVEL_TYPES[key].enabled. */
function typeOn(key, on) { return on && on[key] !== undefined ? !!on[key] : !!LEVEL_TYPES[key].enabled; }
/** The type key a map code plays as (the staged fallback). */
function keyOfCode(code, on) {
  const night = code.charAt(0) === 'N';
  let base = LEVEL_ROTATION.codes[(night ? code.slice(1) : code) || 'S'];
  if (base !== 'standard' && !typeOn(base, on)) base = 'standard';
  if (!night || !typeOn('night', on)) return base;
  if (base === 'standard') return 'night';
  const combo = LEVEL_TYPES[COMBO_OF[base]];
  return (on && on.combos !== undefined ? on.combos : LEVEL_TYPES.combos) && typeOn(COMBO_OF[base], on) ? COMBO_OF[base] : combo.offKey || base;
}
/**
 * Campaign level L's type: frozen { key, base, night, slot (1–5), cycle, finale (slot 5), code }. override: a key played instead
 * (?type= with ?debug=1); on: tools only, { key: bool, combos } for the stage flags. Memoized without either.
 */
export function levelTypeOf(L, override, on) {
  const n = Math.max(1, Math.floor(Number.isFinite(L) ? L : 1));
  const ov = typeof override === 'string' && LEVEL_TYPES[override] && LEVEL_TYPES[override].base ? override : '';
  const memo = !ov && !on;
  if (memo && TYPE_MEMO.has(n)) return TYPE_MEMO.get(n);
  const code = rotationCode(n), key = ov || keyOfCode(code, on), t = LEVEL_TYPES[key], per = LEVEL_ROTATION.cycle1[0].length;
  const out = Object.freeze({ key, base: t.base, night: t.night, slot: (n - 1) % per + 1, cycle: Math.floor((n - 1) / (per * LEVEL_ROTATION.cycle1.length)) + 1, finale: (n - 1) % per === per - 1, code });
  if (memo) TYPE_MEMO.set(n, out);
  return out;
}
/** What level L's stars count against (D16): E_boss, on a Horde base E_hold = round5(eHoldShare·E_boss). */
export function eTargetOf(L, override, on) {
  const e = eBossOf(L);
  const base = levelTypeOf(L, override, on).base;
  if (base === 'horde') return Math.round(HORDE_GEN.eHoldShare * e / 5) * 5;
  // 1.5.0: a chase counts CHASE.eTargetFrac of E_boss, an escort its survivor total (ESCORT.survivorsOf); E_boss until set
  if (base === 'chase' && CHASE.eTargetFrac > 0) return Math.round(CHASE.eTargetFrac * e / 5) * 5;
  if (base === 'escort' && typeof ESCORT.survivorsOf === 'function') return ESCORT.survivorsOf(L);
  return e;
}
/** The 3★ fraction of eTarget for type `key` on level L (D16). */
export function starThreeOf(L, key) {
  const t = LEVEL_TYPES[key], a = t && t.base === 'chase' ? CHASE_GEN.starThreeAt : null;
  let f = t && t.starThree > 0 ? t.starThree : starThree(L);
  for (let i = 0; a && i < a.length && a[i][0] <= L; i++) f = a[i][1];
  return f;
}
/** The first level ≥ fromL of type `key` within 60 (the Field Guide's MEET IT ON LEVEL n); 0 = none. */
export function nextLevelOfType(key, fromL, on) {
  const a = Math.max(1, Math.floor(Number.isFinite(fromL) ? fromL : 1));
  for (let L = a; L < a + 60; L++) if (levelTypeOf(L, null, on).key === key) return L;
  return 0;
}
//
//
//
// ---- TYPES_TEXT (P7) ----
// The level types' UI copy (the fixed lines are in index.html), merged by the spread lines. A number in the copy is read from
// LEVEL_TYPES (the helpers HINTS uses are declared below this region, so it carries its own two).
const TT_NB = String.fromCharCode(0xA0);                               // no-break space
const TT_DASH = TT_NB + '—';                                           // a line breaks after the dash, never before it
const ttPct = (f) => Math.round(f * 100);                              // 0.25 → 25
// 1.5.0 (PLAN C14): the game-over card names the share a loss keeps (ECONOMY.gameOverKeep: 'Half kept +238')
const KEEP_WORD = ECONOMY.gameOverKeep === 0.5 ? 'Half' : `${ttPct(ECONOMY.gameOverKeep)} %`;
export const TYPES_TEXT = deepFreeze({
  hints: {
    // the first enrage (ui passes weapons.storedCount): what it costs and the lever
    'boss.enrage': (stored) => (stored > 0 ? `ENRAGED! IT EATS MORE SOLDIERS EVERY SECOND${TT_DASH} FIRE YOUR STORED WEAPON`
      : `ENRAGED! IT EATS MORE SOLDIERS EVERY SECOND${TT_DASH} A BIGGER SQUAD KILLS IT IN TIME`),
  },
  strings: {
    // every type key's name (district:change modeName, the kicker, accessible names)
    modes: { standard: 'RUN', horde: 'HORDE', night: 'NIGHT', chase: 'CHASE', escort: 'ESCORT', nightHorde: 'NIGHT HORDE',
             nightChase: 'NIGHT CHASE', nightEscort: 'NIGHT ESCORT' },
    types: {
      blackout: 'BLACKOUT',                          // a night level in NIGHT CITY
      aria: { retype: 'new way to play', play: (name) => `Play · ${name}`, next: (name) => `Next · ${name}` },
      // the briefing card at the first run of a type key
      brief: {
        goal: (n) => `★★★ at ${n} survivors`,
        horde: { tagline: 'RUN, THEN HOLD THE LINE',
                 rows: [`RUN THE GATES${TT_DASH} GROW YOUR SQUAD`, `DRAG TO SWEEP YOUR FIRE${TT_DASH} HOLD STILL TO FOCUS`, 'TAP REPAIR TO PATCH THE WALL'] },
        night: { tagline: 'THEY COME OUT OF THE DARK',
                 rows: [`WATCH FOR GLOWING EYES${TT_DASH} RED = RUNNER`, 'MORE SOLDIERS = LONGER FLASHLIGHTS', 'CRATES LAUNCH FLARES AT NIGHT'] },
        // 1.5.0 (r9 P2)
        chase: { tagline: 'OUTRUN THE HORDE TO THE SAFE ZONE',
                 rows: [`MORE SOLDIERS${TT_DASH} THE REAR GUARD HOLDS THEM BACK`, `» GATES SPRINT AHEAD${TT_DASH} DODGE THE WRECKS`, `PLANK GATES GIVE BARRICADES${TT_DASH} TAP DROP`] },
        escort: { tagline: 'GET THE SURVIVORS HOME',   // 1.5.0 (P3)
                  rows: [`STAY BEHIND THE TRUCK${TT_DASH} SHOOT CLIMBERS OFF`, `LEAVE IT FOR A GATE${TT_DASH} THEY CLIMB ON`, 'TAP PLATE TO ARMOR A SIDE'] },
      },
      // results: a type's title and lines (D45), the coaching line after a fail without play (D30)
      results: {
        horde: { title: 'LINE HELD', kills: (n) => `${n} ZOMBIES DOWN`, score: (s) => `SCORE ${s}`, lineHeld: 'Line held',
                 overrun: 'LINE OVERRUN', lost: 'SQUAD LOST', surge: (k, n) => `SURGE ${k}/${n}`,
                 of: (x, y) => `${x} OF ${y} ZOMBIES`, down: (x) => `${x} ZOMBIES DOWN`, kept: (n) => `${KEEP_WORD} kept +${n}`, idle: 'No input: 0 coins',
                 tip: 'MOVE YOUR FIRE AND REPAIR THE WALL' },
        night: { title: 'NIGHT CLEARED', bonus: 'Night bonus' },
        // 1.5.0 (r9 P2; P4: a lost chase reads CAUGHT and names the lever)
        chase: { title: 'ESCAPED', kills: (n) => `${n} ZOMBIES DOWN`, score: (s) => `SCORE ${s}`, bonusMode: 'Escaped', bonus: 'Chase bonus',
                 causes: { squad: 'CAUGHT' }, tip: `GROW YOUR SQUAD${TT_DASH} THE BACK ROWS HOLD THEM OFF` },
        // 1.5.0 (P3): an escort clear / loss (causes: the game-over title of level:failed's cause)
        escort: { title: 'SURVIVORS DELIVERED', bonus: 'Escort bonus', bonusMode: 'Delivered', score: (s) => `SCORE ${s}`,
                  causes: { truck: 'TRUCK OVERRUN' }, tip: 'STAY BEHIND THE TRUCK TO SHOOT THE CLIMBERS' },
        steer: 'STEER TO PICK YOUR GATES',
      },
      enrage: { tag: 'ENRAGED', aria: (s) => `Enrage in ${s} s`, ariaTag: 'Boss enraged' },
      // the HUD kit's action button name ("REPAIR · 3")
      action: (label, n) => (n >= 0 ? `${label} · ${n}` : label),
      nightBright: { normal: 'Normal', bright: 'Bright' },   // SETTINGS Night brightness
    },
  },
  codex: {
    sections: [{ id: 'types', ids: ['type.horde', 'type.night', 'type.chase', 'type.escort'] }],
    titles: { types: 'LEVEL TYPES' },
    // ui keeps these rows "???" / "MEET IT ON LEVEL n" until the type is first played
    entries: {
      'type.horde': { name: 'HORDE', line: `Run the gates, then hold a barricade against thousands: drag to sweep your fire, hold still to focus it, tap REPAIR to patch the wall. ★★★ at ${ttPct(LEVEL_TYPES.horde.starThree)}${TT_NB}% of the level's target squad; +${ttPct(LEVEL_TYPES.horde.bonusMult - 1)}${TT_NB}% level bonus.` },
      'type.chase': { name: 'CHASE', line: `Outrun the horde to the safe zone: soldiers at the back hold it off, » gates sprint ahead, plank gates give barricades for DROP, wrecks trip you. ★★★ at ${ttPct(LEVEL_TYPES.chase.starThree)}${TT_NB}% of the level's target squad; +${ttPct(LEVEL_TYPES.chase.bonusMult - 1)}${TT_NB}% level bonus.` },
      'type.escort': { name: 'ESCORT', line: `Guard a rescue truck to the safe zone: stay in its half of the road to shoot climbers off, follow the green line, tap PLATE to armor a side. ★★★ at ${ttPct(LEVEL_TYPES.escort.starThree)}${TT_NB}% of the survivors; +${ttPct(LEVEL_TYPES.escort.bonusMult - 1)}${TT_NB}% level bonus.` },
      'type.night': { name: 'NIGHT', line: `They come out of the dark: watch the glowing eyes (red = runner). More soldiers light the road farther, crates launch flares; NIGHT CITY is a BLACKOUT. +${ttPct(LEVEL_TYPES.night.bonusMult - 1)}${TT_NB}% level bonus.` },
    },
  },
});
//
//
//
// ---- HORDE_GEN (P3) ----
// HORDE curve and generator keys (PLAN horde TUNING): js/holdgen.js builds each hold's spec from them, tools/holdsim.js models
// them; runtime rule values live in HORDE (P6). Level tables [[L, v], …]: 'lerp' interpolates (end rows held flat), 'step'
// takes the last row with L ≤ the level.
export const HORDE_GEN = deepFreeze({
  eHoldShare: 0.75,                                  // E_hold = round5(0.75·E_boss(L)): the run ends there, the stars count from it
  // HP arrival over the spawn time = rho × the design DPS E_hold·rateBase·p_exp·accuracy (p_exp: fire × damage of
  // expectedRanksOf(L)); lerp 0.57 at L5 → 0.73 at L30 → (1.6.0) 0.85 at L31 → 1.0 at L60 → 1.13 at L120, flat after. L4's own row (A22): the expected shop's fodder sits on the 1-HP floor up to about 0.6, so it weighs on a shop far above L4;
  // the top row is 10 % over the plan's 0.955: at 1.0 or under, with E_boss capped at 1,300, a hands-off squad outlasts L252 (D37)
  rho: [[4, 0.7], [5, 0.57], [30, 0.73], [31, 0.85], [60, 1.0], [120, 1.13]],
  surplusExp: 1.0,                                   // D26: HP × util.shopComp(p, p_exp, profileExp, surplusExp) / p_exp^profileExp
  baseHp: { walker: 2, runner: 1.5, crawler: 1.5, brute: 24, spitter: 8 },   // unit HP = baseHp × hz
  // `count` surges: the first at firstAt s, then gap ± jitter s (consecutive gaps never within antiRhythm s); each spawns over
  // window s with ns(L) × shares[i] fodder (× swarm) at C = E_hold; a trickle adds `trickle` of the fodder over the spawn time
  surges: {
    count: 3, firstAt: 2, gap: 20, jitter: 3, antiRhythm: 1.2, window: [3.0, 5.5], shares: [1.20, 1.25, 1.30], trickle: 0.12,
    ns: [[4, 1820], [5, 2420], [30, 2400], [60, 2700]],   // lerp; L4 2,000 × 0.651 / 0.717: its fodder all sits on the 1-HP floor; the L5 row and rho's keep L9's thinnest surge ≥ 1,000 on screen (A21)
    // from L19 a later surge may be DOUBLE (never a pincer): `split` on the named side, the rest lag s later on the other flank
    double: { from: 19, chance: 0.4, lateFrom: 35, lateChance: 0.6, split: 0.55, lag: [4.0, 6.5] },
  },
  // the bag grows by level (step); surge 1 from `opener` (not the centre a parked lane holds, A4), surge 2 from `second`, no
  // repeats; a flank sends `flank` to its end
  patterns: {
    bag: [[4, ['center', 'flankL', 'flankR']], [9, ['pincer', 'sweepLR', 'sweepRL']], [13, ['split', 'crawlerCarpet']],
          [19, ['brutePush', 'spitterBattery']], [23, ['runnerRush']]],
    opener: ['flankL', 'flankR', 'pincer', 'runnerRush'], second: ['flankL', 'flankR', 'pincer'], flank: 0.8,
  },
  // from L20 list[(7·L + (seed >> 3)) mod 5]: stampede (+runners, the last surge a runner rush), siege (brutes and spitters
  // ×1.5, the last surge a brute push), swarm (surges ×1.25), pincer (pincer / split / sweep patterns)
  variants: { from: 20, list: ['standard', 'stampede', 'siege', 'swarm', 'pincer'], stampedeRunners: 0.12, siege: 1.5, swarm: 1.25 },
  mix: [[4, [0.75, 0.15, 0.10]], [9, [0.70, 0.18, 0.12]], [20, [0.66, 0.21, 0.13]]],   // step: walker / runner / crawler
  // brutes min(cap, per·L) from L13; spitters `early` on L9–12, then min(cap, at13 + per·(L − 13)); spitKills per lob (step)
  counts: {
    brutes: { from: 13, per: 0.8, cap: 50 },
    spitters: { from: 9, early: 6, lateFrom: 13, at13: 12, per: 0.25, cap: 18 },
    spitKills: [[1, 1], [20, 2]],
  },
  // live scaling at the dig-in, r = C / E_hold (util.holdLiveScale / holdLiveHp): above E_hold counts × min(cap, r^expAbove) and
  // unit HP × r^hpExpAbove (r^1.0 together); below it unit HP × max(floor, r)^exp — never fewer units (A9). P9 keys (A4)
  live: { exp: 0.75, expAbove: 0.75, hpExpAbove: 0.25, floor: 0.4, cap: 2 },
  // first meeting (D29, A9): an eased surge and the trickle after it spawn with HP × threat, never fewer units; surge 1 needs
  // ≥ surge1NeedsDecisions counted run decisions, a later one a counted hold action in the window before it (D30)
  firstMeet: { threat: 0.85, surge1NeedsDecisions: 3, laterNeedsAction: true },
  assist: { kitsPerStep: 1, capPerStep: 1, maxSteps: 4 },   // D35: + kits and kit cap per assist step k ≤ maxSteps
  climb: { ref: 330, lo: 1, hi: 2 },                 // climber pacing × clamp(ref / E_hold, lo, hi) (util.holdClimbK)
  // drops at `at` × the spawn time, count by level (step), at |x| in `x` m: clear of a lane parked at the centre (1.25 + crate
  // 0.4; D30); from airstrikeFrom drop 2 is an AIRSTRIKE with ≥ airstrikeKits kits held
  supply: { at: [0.35, 0.70], x: [2.0, 3.0], count: [[1, 0], [9, 1], [13, 2]], airstrikeFrom: 32, airstrikeKits: 3 },
  // bossIdOf(L) spawns spawnAfter s after the last surge starts; HP util.holdBossHp: hpFrac·hpPerE·E_boss·factor (× BOSSES hpMult)
  // × clamp(r^ratioExp, ratioMin, ratioMax) × clamp(p^(mExp·min(1, r)), 1, mMax) × bdExp^(1 − mExp)·bd^mExp (p = fire × damage,
  // bd = bossDamage, bdExp the expected shop's); ratioExpAbove above E_hold: the A4 key, at its top (HORDE-STEER-IDLE)
  boss: {
    hpFrac: 0.38, hpPerE: 24, spawnAfter: 2,
    factor: { hulk: 1.0, spitterQueen: 1.0, juggernaut: 1.2, colossus: 0.95, colossusPrime: 0.95, hulkTwins: 1.0 },
    ratioExp: 0.6, ratioExpAbove: 1.0, ratioMin: 0.6, ratioMax: 2, mExp: 0.9, mMax: 10,
  },
  // the debut hold: surge 1 centre, surge 2 a flank, no brutes, spitters, drops or boss attacks, enrage after enrageS; level =
  // LEVEL_TYPES.horde.debut (holdSpec's default; validateHoldSection checks)
  debut: { level: 4, enrageS: 30 },
  // kill coin = scale(L)·N_v1(L) / N_v2 (N_v2 = the hold's units at C = E_hold): scale lerp to its last row, then its last value·N_v1(lateRef) / N_v1(L);
  // N_v1 = mult·(base + per·min(L, to) + perLate·clamp(L − to, 0, toLate − to)) to `round`. P9 (row 31): to L59 the crowd pays about 26 % of a clear at coinMult 1;
  // from toLate on its total stays 990, so a late clear keeps to RUN pay. Its share falls under 25 % from about L150: the rest of a late clear already pays about a RUN clear
  coins: {
    scale: [[4, 0.2], [300, 0.2]], lateRef: 300,
    n1: { base: 67, per: 80, to: 13, perLate: 47, toLate: 60, mult: 1.5, round: 50 },
    lineHeldPerL: 10, kitRefund: 10,
  },
  // generateRunSteps options (D39): gate events (step); fixed lines ≤ lim·E_hold at both shops from `from`, the long budget +
  // side repair at ≥ win·E_hold from repairFrom; the debut run has no ÷, two-red or lesser-evil events; one kit crate, and from
  // kitsLaneFrom a gate event with a kitsLane (KITS ×2) lane
  run: {
    gates: [[4, 4], [9, 5], [23, 6]],
    fixed: { lim: 0.80, win: 0.84, shops: ['expected', 'max'], from: 4, repairFrom: 4 },
    debut: { noDiv: true, noTwoRed: true, noLesser: true },
    crate: 'item.kit', kitsLane: 'item.kit2', kitsLaneFrom: 13,
  },
});
//
//
//
// ---- CROWD (P4) ----
// The Horde crowd engine (js/crowd.js; PLAN horde part 2). Only what is DRAWN varies by tier; the simulation never does.
export const CROWD = deepFreeze({
  // pool: slots (alive + dying + slack), the feed's alive cap, the boss-burst reserve above it, the spawn queue (a whole hold: ≤ 13,500)
  slots: 3072, feedCap: 2048, reserve: 256, queueCap: 16384,
  grid: { x0: -12, x1: 12, z0: -80, z1: 2 },                    // 1 m cells: counting sort, separation, hit tests
  // hold field: wall face, half-width, throat / funnel / street (the crowd is clamped to them), the feed band (<= feedDens per
  // cell, x within ±feedX, tries / spawns per tick), the squad line a climber / breacher reaches, the spitter rule zone, the
  // rifle reach (a round pierces no unit behind it), climb speed, flee speed (× unit speed) and release z
  field: { wallZ: -3.9, wallHalf: 4, throatZ: -7, funnelZ: -25, streetHalf: 11, feedZ: [-70, -46], feedDens: 3, feedX: 10.7,
    feedTries: 6, feedPerTick: 96, reachZ: -2.57, spitZ: -19.6, rangeZ: -44.3, climbSpeed: 3, fleeK: 1.2, fleeZ: -76 },
  radius: 0.27,                                                 // separation radius
  // steering: x gain by zone (street / funnel / at the wall), cap m/s, sideways diffusion, accel 1/s, crowd density cap per
  // cell (the cell ahead above it slows, above 2× stops), relief m/s per unit a cell holds above 2× the cap (it backs off)
  steer: { street: 0.06, funnel: 0.45, wall: 0.9, max: 1.8, diffuse: 0.3, accel: 6, densCap: 3.4, relief: 0.5 },
  sep: { max: 10, k: 0.65, zMin: -76 },                         // half-shell separation: per-cell cap, gain, rows behind zMin skipped
  // per type (ZOMBIES.common.types order): speed m/s, hit radius / height, gait Hz, leg / arm swing, arm rest and how much higher
  // the arms go at the wall (rad, + = forward), bob, far = the impostor's half width of the torso, shoulder height, reach of the arms,
  // height (m); crawlers stay under the bullets to hitZ and lunge the last [m, m/s]
  speedJitter: 0.05,
  units: {
    walker: { speed: 5, hitR: 0.3, height: 1.6, gait: [1.6, 2.4], leg: 0.5, arm: 0.28, armRest: 1.1, wall: 0.5, bob: 0.05, far: [0.17, 1.15, 0.3, 1.58] },
    runner: { speed: 7, hitR: 0.28, height: 1.5, gait: [2.6, 3.2], leg: 0.8, arm: 0.3, armRest: 0, wall: 1.7, bob: 0.06, far: [0.17, 1.2, 0.4, 1.5] },
    crawler: { speed: 3.5, hitR: 0.3, height: 0.7, gait: [2.2, 2.8], leg: 0.3, arm: 0.45, armRest: 0, wall: 0.4, bob: 0.03,
      far: [0.17, 0.42, 0.48, 0.6], hitZ: -14, lunge: [3, 6] },
    brute: { speed: 3, hitR: 0.6, height: 2.8, gait: [1, 1.3], leg: 0.35, arm: 0.35, armRest: 0.6, wall: 0.5, bob: 0.08, far: [0.66, 2.3, 1.1, 2.45] },
    spitter: { speed: 2.4, hitR: 0.32, height: 1.7, gait: [1, 1.4], leg: 0.35, arm: 0.15, armRest: 1.3, wall: 0.3, bob: 0.03, far: [0.34, 1.28, 0.36, 1.7] },
  },
  // drawn cap (instances, nearest first), LOD0 count and z bands, shadow casters (High: the LOD0 customDepthMaterial), carpet
  // rows, gore ring, governor floor (software GL: a fixed hard cap). 'sw' = software GL at any tier
  tiers: {
    high: { cap: 2048, lod0: 400, lod0Z: -30, lod1Z: -58, shadows: 150, carpetRows: 40, gore: 256, floor: 1024 },
    med: { cap: 1400, lod0: 260, lod0Z: -24, lod1Z: -50, shadows: 0, carpetRows: 40, gore: 192, floor: 700 },
    low: { cap: 800, lod0: 160, lod0Z: -16, lod1Z: -40, shadows: 0, carpetRows: 40, gore: 96, floor: 400 },
    sw: { cap: 500, lod0: 40, lod0Z: -8, lod1Z: -34, shadows: 0, carpetRows: 24, gore: 32, floor: 500 },
  },
  dyingReserve: 0.1,                                            // A13(b): this share of the drawn cap is kept for dying bodies
  xfade: 48,                                                    // LOD0 slots cross-faded (4×4 Bayer) into LOD1
  near40: -43.9,                                                // 'within 40 m of the wall' (on-screen counts)
  // governor: reference = median frame interval of the last refS s before the hold; above up × for upS s: cap × down (to the
  // floor); after raiseS s at <= raise ×: + step; the auto-scaler's drops wait dropOkS s at the floor; ema rate, hitch filter
  governor: { refS: 10, up: 1.3, upS: 2, down: 0.85, raise: 1.1, raiseS: 6, step: 0.1, dropOkS: 3, ema: 0.1, hitchMs: 250 },
  // rendering: copies per instanced draw (LOD0 / LOD1 / LOD2), crumple s, hit flash (1.8.0: × his own colours, as
  // ZOMBIES.common.hitFlashGlow) / cool-down s, view fill (× sun, × sky), body colour ceiling (linear), spitter acid glow
  render: { K: [32, 64, 128], deathS: 0.65, flash: 1.2, flashCool: 0.25, fill: [0.3, 0.25], bodyMax: 0.9, sac: 0.6 },
  // eyes (PALETTE.zombie's × hdr): full only near the wall (z > nearZ), × band from bandZ (under the bloom threshold), × far at farZ; carpet × carpet
  eye: { hdr: 1.5, nearZ: -11, bandZ: -13, farZ: -24, band: 0.56, far: 0.5, carpet: 0.45 },
  skins: [[1, 1, 1], [1.3, 1.1, 0.9], [0.78, 0.88, 0.85], [1.1, 1, 1.25]],   // four skin tones (× PALETTE.zombie's, linear); the shirts are the run's
  // carpet: silhouette rows from its front to back z over ±half, walking m/s; when the cap binds the front follows the farthest
  // drawn unit (clamped to nearest, eased /s); density clamp((queued + undrawn + d[0]) / d[1], d[2], 1); fade s after flee / end
  carpet: { front: -46, back: -100, half: 11, speed: 2.4, nearest: -10, ease: 6, density: [600, 1500, 0.35], fade: 1.5 },
  gore: { color: PALETTE.goo.splat, size: [0.7, 1.6], maxZ: -60 },
  tracers: { cap: 192, color: 0xFFD27A, hdr: 3, speed: 95, len: 1.4, y: 1.15 },   // pierce streaks: the first to the last unit of a round
  killsHz: 30,                                                  // crowd:kills batches
});
//
//
//
// ---- HORDE + HORDE_TEXT + HORDE_AUDIO (P6) ----
// The hold's runtime rules (js/hold.js, boss.js hold mode; PLAN horde 'Fixed values'). tools/holdsim.js RULES models the same
// numbers, but for the engine-only wall keys slotReach, lurch and passSpeed and pileZone (7 m here, 3 in the model: the engine's
// crowd queues back instead of stacking in the wall row): change both (or nothing). The surge plan, counts, HP scale, first-meeting ease and the assist live in HORDE_GEN (P3,
// one source through each script's hold spec); the hold-action window is LEVELS.curve.assist.windowS. m = metres in the
// squad frame (the wall face at z −3.9, the squad never moves); s = seconds of the hold clock (crowd.t).
export const HORDE = deepFreeze({
  // field: wall face z, half-width, sections of segW m, the squad's front row (a climber / breacher bites there; a brute stops
  // brute m before it), the gap a rebuild needs clear (no unit nearer than gapZ, for rebuildClearS s), the rifle reach, the
  // planks' height / depth, the firing step's top (the squad's rear rows), the side closures to the throat
  field: { wallZ: -3.9, wallHalf: 4, segW: 2, sections: 4, frontZ: -2.3, brute: 0.4, gapZ: -5.5, rangeZ: -44.3, throatZ: -7,
    height: 1.1, depth: 0.8, stepY: 0.45, stepZ: [-3.5, -1.0], stepX: 3.6 },
  // the dig-in: the road stops over stopS s (the face at wallZ when it does); the barricade shows on the road from appearZ;
  // HOLD THE LINE for bannerS s; tier changes frozen for freezeS s from the hold's start (engine.freezeQuality); a manual tier on
  // software GL holds at render scale softwareScale
  stop: { stopS: 2.5, appearZ: -130, bannerS: 2.2, freezeS: 3, softwareScale: 0.85 },
  // fire: lane half-width, in-lane share at full focus, FOCUS (rate from focusFrom to 1 over focusT s of dwell; three glow steps),
  // pierce, rounds/s cap (folded), the boss share β (in lane / during
  // a wind-up / out of lane) for shooters whose column passes within bossR of the boss (of the nearer Twin: holdsim's rule, the
  // model P3 tuned), the boss share's aim height, the spitter share, tracer heights (pileY over a pile, clearing the planks)
  fire: { laneHalf: 1.25, laneShare: 0.8, focusT: 0.8, focusFrom: 0.5, focusSteps: [0.34, 0.67, 1],
    pierce: 4, rateCap: 90, beta: 0.5, betaWind: 0.75, betaOut: 0.2, bossR: 1.77, bossY: 2.4, spitBeta: 0.5,
    twinR: 1.25,                // 1.5.0: each Hulk Twin's column reach (one lane half-width: a sweep past the Twins feeds them less)
    twinLane: 0.8,              // 1.6.0: in-lane shots feed a Twin only this near the lane centre
    tracerY: 1.0, pileY: 1.3 },
  // the wall: section HP, claw slots, claw delay (brute), claw WP/s per type (ZOMBIES.common.types order), the pile above which
  // one non-brute climbs every climbK·max(climbMin, climbEvery·pile / (pile − slots)) s (from pileZone m behind the face: the
  // crowd queues back where holdsim's row stacks in 3 m; a tick old), the climber's start above the planks, the breach: tokens per s (rate + widen·s open, ≤ max, banked ≤ bank), a
  // passing unit's nudge past the face and its lunge (m/s); all four down for overrunS s ends the hold; damaged / critical below these fractions;
  // a pile unit within slotReach m of the face takes a free slot and lurches up to it at lurch m/s
  wall: { segHp: 100, slots: 5, clawDelay: 0.5, bruteClawDelay: 1.0, claw: [3, 3, 2.25, 12, 0], pile: 10, pileZone: 7,
    climbEvery: 0.8, climbMin: 0.8, climbLift: 0.4, breachRate: 2, breachWiden: 0.6, breachMax: 8, breachBank: 2, passZ: 0.05, passSpeed: 14,
    overrunS: 3, damaged: 0.67, critical: 0.34, slotReach: 1, lurch: 4 },
  // kits: +repairWp over repairTime s on a standing section; a breached one rebuilds to rebuildWp once its gap stayed clear
  // rebuildClearS s; a section cool-down; start / cap (+ run crates, + assist steps HORDE_GEN.assist); bubbles under bubbleBelow
  kits: { repairWp: 60, repairTime: 0.8, rebuildWp: 50, rebuildClearS: 0.5, cool: 1.5, start: 2, cap: 6, bubbleBelow: 0.5 },
  // supply drops (spec.supply [{ t, x }]): a crate opens when its centre stays within fire.laneHalf of the lane for openS s,
  // it lies life s; it falls from dropY m over fallS s
  supply: { openS: 1.0, life: 6, dropY: 9, fallS: 0.9 },
  // the airstrike (from HORDE_GEN.supply.airstrikeFrom, drop 2 with ≥ airstrikeKits kits): bombs walk the lane from z0 to z1 in
  // seconds, each a splash m circle, together worth dpsS s of squad DPS
  airstrike: { bombs: 5, z0: -8, z1: -40, seconds: 1.5, splash: 3, dpsS: 10, warnS: 0.8 },
  // spitters stop at holdZ + (slot mod 5)·step − spread (±1.6 m) and hold only inside |x| ≤ colX (side-stepping in at side m/s),
  // lob every `every` s (the first after first[0] + first[1]·frac) with a telegraph s arc; kills per lob = spec.spitKills
  spit: { holdZ: -18, step: 0.8, spread: 1.6, colX: 3.4, side: 1.2, every: 2.5, first: [0.6, 0.8], telegraph: 0.6 },
  // a brute past a breach swings every `every` s (the first after first s) for clamp(round(frac·C), min, max) soldiers
  bruteSwing: { every: 1, first: 0.6, frac: 0.06, min: 1, max: 3 },
  runner: { retargetZ: -23.9, weakBelow: 0.66 },   // runners re-target the weakest section (under weakBelow) until 20 m out
  // stored weapons in the lane (weaponFrame), on top of the full rifle fold: the shotgun's and minigun's rounds add `add` × the
  // fold (in rounds and DPS: the model's +100 % lane DPS) over the lane's middle out to ± their m (wider than the rifles' lane:
  // those already take most of what walks into it), the laser across the lane, rockets at the densest 1 m cell of the lane
  // within reach m of the squad (splash m), the railgun's bolt the lane wide
  weapons: { add: 1, shotgun: 2.2, minigun: 2.4, laser: 1.25, railgun: 1.25, rocketReach: 30, rocketSplash: 3, rocketZ: -6.5 },
  // troops in the hold: the flamer at the wall centre on the step, its jet flameReach m long, the sniper and medic on the step's flanks, the drone above
  // the lane, the APC behind the weakest section (it soaks breach bites)
  troops: { flameReach: 4, flamer: [0, -2.0], sniper: [-3.3, -1.4], medic: [3.3, -1.4], droneY: 5.2, droneZ: -6, apcZ: -0.4 },
  // the hold boss (boss.js hold mode): spawn z, walk m/s, the hold line, Twins at ±twinX (the second twinBack m behind), the
  // crowd pushed out of push m, the first wind-up firstWindup s after arriving (the second twin offset s later), stagger at a
  // share of max HP dealt during a wind-up (Juggernaut staggerJug) for staggerS s, the enrage enrageS s after arriving (the
  // debut's from the spec): charge m/s to wallZ − enrageStop, break WP/s, chew max(chewMin, round(chewPerE·E_hold))·(1 + n)/s;
  // phase minions (BOSSES onEnter spawns and lastHorde) × minionScale (brutes × bruteMinionScale) minionBack m behind it within
  // ±minionX (and as far again back); a sniper's capped shot lands sniperShot of its max HP (after bossDamage; about a tenth of the rifles' 0.07 in
  // the same 1.5 s); per archetype the attack cycle and its interval per phase; wind-ups (s), section WP and kills
  boss: {
    spawnZ: -62, walk: 2.4, holdZ: -12, twinX: 2.2, twinBack: 1.5, push: 1.8, firstWindup: 2, twinOffset: 2.5,
    enrageS: 20, stagger: 0.04, staggerJug: 0.06, staggerS: 1.0, enrageWalk: 6, enrageStop: 0.6, enrageBreak: 150, chewPerE: 0.05, chewMin: 3,
    minionScale: 10, bruteMinionScale: 3, minionBack: 6, minionX: 2.5, sniperShot: 0.0075,
    windup: { slam: 1.2, acid: 1.0, charge: 1.6 }, wp: { slam: 45, acid: 45, charge: 60 }, slamKills: { frac: 0.05, min: 3 },
    acidGlobs: 3, acidX: 3,
    archetypes: {
      hulk: { attacks: ['slam'], interval: [5, 5, 3] },
      spitterQueen: { attacks: ['acid'], interval: [3, 3, 2] },
      juggernaut: { attacks: ['charge'], interval: [4.5, 4.5, 3] },
      colossus: { attacks: ['slam', 'acid', 'charge'], interval: [4.5, 4.5, 3] },
      colossusPrime: { attacks: ['slam', 'acid', 'charge'], interval: [4.5, 4.5, 3] },
      hulkTwins: { attacks: ['slam'], interval: [5, 5, 3] },
    },
  },
  actions: { laneM: 2 },   // D30: a hold action = lane-target travel ≥ laneM in the window (LEVELS.curve.assist.windowS), a repair or a crate
  // lessons keyed to first sight (D40): the lane's travel that ends 'DRAG TO SWEEP', a brute this near the wall, a section under
  // repairBelow; at most one slow-mo lesson per hold (JUICE.slowmo.bossTutorial)
  lessons: { sweepM: 2, bruteNear: 20, repairBelow: 0.5 },
  // HUD kit: anchors / counter / focus at hz; the repair bubble's world height over the planks; banner colours
  hud: { hz: 10, bubbleY: 1.9, banner: 0xFF7A2F, danger: 0xFF3B3B, good: 0x5FE07A },
  // the barricade per district (sRGB): planks, posts, sheet metal / boards, sandbags, accent (paint, hazard tape), debris
  look: {
    sunset: { plank: 0x8A6440, post: 0x5C4128, sheet: 0x9C9488, bag: 0xB59A6A, accent: 0xFF9F43, debris: 0x6E5A44 },
    overcast: { plank: 0x7C7468, post: 0x4E4A44, sheet: 0x8E979E, bag: 0x9E9580, accent: 0xE8E2C8, debris: 0x5E5C58 },
    night: { plank: 0x5A4A5E, post: 0x2E2A36, sheet: 0x46506A, bag: 0x6E6658, accent: 0xFF4FD8, debris: 0x3A3644 },
    toxic: { plank: 0x6A5A3A, post: 0x3A3A30, sheet: 0x7E7A50, bag: 0x8A8460, accent: 0xE8D23A, debris: 0x4A4838 },
    ash: { plank: 0x4A3A30, post: 0x2A221E, sheet: 0x7A4A36, bag: 0x7A6E62, accent: 0xFF5A2A, debris: 0x3A322E },
    frozen: { plank: 0x8C8A84, post: 0x5E6268, sheet: 0xAEC2D0, bag: 0xC8C4BA, accent: 0xBFE6FF, debris: 0x7E848C },
    tide: { plank: 0x8E8270, post: 0x5A5448, sheet: 0x8EB0AE, bag: 0xC8B48A, accent: 0xFF5A3A, debris: 0x6A6456 },
    blossom: { plank: 0x9A7458, post: 0x6A4E3A, sheet: 0xB0A49C, bag: 0xC8B090, accent: 0xFFB3C8, debris: 0x7E6656 },
  },
  // the marks (one instanced draw): section bars (over the planks, m), the lane band, crate rings, colours (sRGB)
  marks: { barY: 1.35, barW: 1.6, barH: 0.16, laneY: 0.03, laneLen: 38, crateRingY: 0.9, ok: 0x5FE07A, warn: 0xFFC23A, bad: 0xFF3B3B, lane: 0xFFE08A, crate: 0x5FD0FF },
});
//
//
//
// ---- HORDE_TEXT (P6): the hold's lessons (HINTS), banners and labels (STRINGS.hold) and its FIELD GUIDE section ----
const HOLD_NB = String.fromCharCode(0xA0), HOLD_DASH = HOLD_NB + '—';
const HOLD_SUPPLY_L = nextLevelOfType('horde', HORDE_GEN.supply.count.find((r) => r[1] > 0)[0], { horde: true }) || LEVEL_TYPES.horde.debut;
const HOLD_AIR_L = nextLevelOfType('horde', HORDE_GEN.supply.airstrikeFrom, { horde: true }) || HORDE_GEN.supply.airstrikeFrom;   // past LEVELS.count: told in the supply row
export const HORDE_TEXT = deepFreeze({
  hints: {
    'hold.sweep': 'DRAG TO SWEEP YOUR FIRE',
    'hold.focus': `HOLD STILL TO FOCUS${HOLD_DASH} FULL FIRE AFTER ${HORDE.fire.focusT}${HOLD_NB}s`,
    'hold.flank': (side) => `THEY'RE HITTING THE ${side < 0 ? 'LEFT' : 'RIGHT'}${HOLD_DASH} SWEEP THERE`,
    'hold.repair': 'TAP REPAIR TO PATCH IT',
    'hold.stagger': `HIT HIM WHILE HE WINDS UP${HOLD_DASH} STAGGER HIM!`,
    'hold.brute': `BRUTES SMASH THE WALL${HOLD_DASH} FOCUS FIRE ON THEM`,
    'hold.climb': `A BIG PILE CLIMBS THE WALL${HOLD_DASH} THIN IT OUT`,
    'hold.breach': `BREACH!${HOLD_DASH} CLEAR THE GAP, THEN REPAIR`,
    'hold.supply': 'KEEP YOUR LANE ON THE CRATE TO OPEN IT',
    'hold.airstrike': 'AIRSTRIKE DOWN YOUR LANE!',
    'hold.weapons': 'WEAPONS FIRE DOWN YOUR LANE',
  },
  strings: {
    hold: {
      start: 'HOLD THE LINE',
      variants: { standard: '', stampede: 'STAMPEDE', siege: 'SIEGE', swarm: 'SWARM', pincer: 'PINCER' },
      double: 'DOUBLE SURGE',
      surge: (i, n) => `SURGE ${i}/${n}`,
      next: (s) => `NEXT SURGE ${s}`,
      boss: 'BOSS',
      left: (n) => `${n.toLocaleString('en-US')} LEFT`,
      collapsing: (s) => `LINE COLLAPSING ${s}…`,
      reinforcements: (k) => `REINFORCEMENTS: +${k} REPAIR KIT${k === 1 ? '' : 'S'}${HOLD_DASH} TAP REPAIR`,
      breach: 'BREACH!',
      stagger: 'STAGGER!',
      repair: 'REPAIR',
      clearGap: 'CLEAR THE GAP',
      noKits: 'NO KITS',
      repairing: 'REPAIRING',     // 1.5.0: a press on a section still in its repair cool-down
      kit: (n) => `+${n} KIT${n === 1 ? '' : 'S'}`,
      airstrike: 'AIRSTRIKE',
      // the hold boss's name card tagline (PLAN horde UI; the card shows the boss's name above it)
      cards: { hulk: 'SMASHES THE WALL', spitterQueen: 'ACID OVER THE WALL', juggernaut: 'CHARGES TWO SECTIONS', colossus: 'BREAK HIS SHIELD',
        colossusPrime: 'BREAK HIS SHIELD', hulkTwins: 'TWO AT ONCE' },
    },
  },
  codex: {
    sections: [{ id: 'hold', ids: ['hold.barricade', 'hold.lane', 'hold.focus', 'hold.climb', 'hold.breach', 'hold.overrun', 'hold.surges', 'hold.supply'] }],
    titles: { hold: 'THE HOLD' },
    unlock: { 'hold.barricade': LEVEL_TYPES.horde.debut, 'hold.lane': LEVEL_TYPES.horde.debut, 'hold.focus': LEVEL_TYPES.horde.debut,
      'hold.climb': LEVEL_TYPES.horde.debut, 'hold.breach': LEVEL_TYPES.horde.debut, 'hold.overrun': LEVEL_TYPES.horde.debut,
      'hold.surges': LEVEL_TYPES.horde.debut, 'hold.supply': HOLD_SUPPLY_L },
    entries: {
      'hold.barricade': { name: 'BARRICADE', line: `${HORDE.field.sections} sections of ${HORDE.wall.segHp} HP. Up to ${HORDE.wall.slots} zombies claw each one; tap a section's bubble or REPAIR to patch it (+${HORDE.kits.repairWp} per kit).` },
      'hold.lane': { name: 'FIRE LANE', line: `Drag to sweep it along the wall: ${Math.round(HORDE.fire.laneShare * 100)} % of your fire goes down it, the rest covers the other sections.` },
      'hold.focus': { name: 'FOCUS FIRE', line: `Shooters in the lane start at ${Math.round(HORDE.fire.focusFrom * 100)} % and reach full fire after ${HORDE.fire.focusT} s of holding still.` },
      'hold.climb': { name: 'CLIMBERS', line: `When more than ${HORDE.wall.pile + HORDE.wall.slots} zombies pile at a section, one climbs over and bites. Thin the pile.` },
      'hold.breach': { name: 'BREACH', line: `A broken section lets ${HORDE.wall.breachRate} zombies a second through (more the longer it stays open). Clear the gap, then a kit rebuilds it to ${HORDE.kits.rebuildWp}.` },
      'hold.overrun': { name: 'LINE OVERRUN', line: `All ${HORDE.field.sections} sections down for ${HORDE.wall.overrunS} s and the hold is lost. Any rebuild resets the countdown.` },
      'hold.surges': { name: 'SURGE BAR', line: `Three surges, then the boss. The counter shows how many zombies are left; the boss's death ends the hold.` },
      'hold.supply': { name: 'SUPPLY DROP', line: `A crate lands beside the wall: keep your lane on it for ${HORDE.supply.openS} s to open it (+1 kit). From level ${HOLD_AIR_L} the second one, opened with ${HORDE_GEN.supply.airstrikeKits}+ kits, calls an AIRSTRIKE down your lane.` },
    },
  },
});
//
//
//
// ---- HORDE_AUDIO (P6): the hold's cues, played on its events (AUDIO_CUES 'on') or looped ('audio:loop') ----
export const HORDE_AUDIO = deepFreeze({
  // a surge: a low two-note horn (sawtooth through a low-pass), the second a fourth up
  hold_surge: { on: 'horde:surge', noAtten: true,
    layers: [{ src: 'sawtooth', f: hz(N.C3), ms: 420, attack: 40, decay: 300, filter: { type: 'lowpass', f: 900 }, gain: 0.32 },
             { src: 'sawtooth', f: hz(N.F3), ms: 520, delayMs: 300, attack: 40, decay: 380, filter: { type: 'lowpass', f: 1000 }, gain: 0.32 }] },
  // a section breaks: splintering wood (band noise sweeping down) + a low crack
  hold_breach: { on: 'horde:breach', coalesceMs: 80,
    layers: [{ src: 'noise', ms: 320, attack: 2, decay: 220, filter: { type: 'bandpass', f: 2600, fEnd: 500, q: 1.1 }, gain: 0.7 },
             { src: 'sine', f: 120, fEnd: 50, ms: 220, shaper: 0.4, gain: 0.5 }] },
  // a repair: three hammer knocks
  hold_repair: { on: 'horde:repair', coalesceMs: 60,
    layers: [{ src: 'band', ms: 50, attack: 1, decay: 20, filter: { type: 'lowpass', f: 2400 }, gain: 0.8 },
             { src: 'band', ms: 50, delayMs: 150, attack: 1, decay: 20, filter: { type: 'lowpass', f: 2400 }, gain: 0.7 },
             { src: 'band', ms: 50, delayMs: 300, attack: 1, decay: 20, filter: { type: 'lowpass', f: 2400 }, gain: 0.6 },
             { src: 'triangle', f: 660, ms: 90, delayMs: 320, gain: 0.25 }] },
  // kits gained (a crate, the reinforcements): a short rising pair on the reward bus
  hold_kits: { on: 'horde:kits', bus: 'reward', noTimeScale: true,
    layers: [{ src: 'triangle', f: hz(N.E5), ms: 90, attack: 4, gain: 0.45 }, { src: 'triangle', f: hz(N.B5), ms: 140, delayMs: 90, attack: 4, gain: 0.45 }] },
  // a supply drop opens: a crate lid + a bright chime
  hold_supply: { on: 'horde:supply', bus: 'reward', noTimeScale: true,
    layers: [{ src: 'noise', ms: 80, attack: 1, filter: { type: 'lowpass', f: 1500 }, gain: 0.5 },
             { src: 'sine', f: hz(N.A5), ms: 220, delayMs: 60, attack: 5, decay: 160, gain: 0.35 }] },
  // the airstrike: a falling whistle (bombs land as fx bursts with the thud cue)
  hold_airstrike: { on: 'horde:airstrike', noAtten: true,
    layers: [{ src: 'sine', f: 1400, fEnd: 500, ms: 800, attack: 30, decay: 600, gain: 0.25 },
             { src: 'brown', ms: 700, delayMs: 700, attack: 4, decay: 500, filter: { type: 'lowpass', f: 600 }, shaper: 0.5, gain: 0.9 }] },
  // the boss is staggered: a heavy clang
  hold_stagger: { on: 'horde:stagger', noAtten: true,
    layers: [{ src: 'square', f: 220, fEnd: 180, ms: 160, attack: 1, decay: 120, filter: { type: 'bandpass', f: 1200, q: 2 }, gain: 0.4 },
             { src: 'band', ms: 70, attack: 1, gain: 0.6 }] },
  // LINE COLLAPSING: one alarm beep per second of the countdown
  hold_alarm: { on: 'horde:collapse', noAtten: true,
    layers: [{ src: 'square', f: 880, ms: 140, attack: 2, decay: 60, filter: { type: 'lowpass', f: 2400 }, gain: 0.3 },
             { src: 'square', f: 660, ms: 140, delayMs: 160, attack: 2, decay: 60, filter: { type: 'lowpass', f: 2400 }, gain: 0.3 }] },
  // the horde bed while the hold runs (audio:loop): a groaning, filtered roar that the crowd's size sets the gain of
  hold_roar: { repeatMs: 1600,
    layers: [{ src: 'brown', ms: 1700, attack: 300, decay: 1200, filter: { type: 'bandpass', f: 380, q: 0.6 }, gain: 0.5 },
             { src: 'sawtooth', f: 62, fEnd: 55, ms: 1700, attack: 400, decay: 1100, filter: { type: 'lowpass', f: 260 }, gain: 0.18 }] },
});
//
//
//
// ---- NIGHT + NIGHT_DISTRICTS + NIGHT_TEXT + NIGHT_AUDIO (P5) ----
// NIGHT (PLAN night TUNING): a RUNTIME-ONLY modifier, read by js/night.js. variant: program defines per tier (1 FULL, 2 LITE, 3 MIN;
// D15). vision: reach R = clamp(base + perSqrt·√C, min, cap) m with C = the squad COUNT, cap = max, past capFrom falling capPerLevel per
// level to capFloor; ÷firstMeet on a first meeting (D34); the cone (deg) widens with √C. bright: the 'Bright' setting (never reach or
// eyes). flare: lands `ahead` m in front, +bonus m reach for seconds (late[1] from level late[0]). light: I = intensity·(0.75 + 0.25·
// min(1, √(C / countRef))), falloff d^−decay·(1 − (d/R)^4)².
// eyes (B6): dots ≥ minDotCss CSS px and minDotPx device px tall, widthK × as wide, a gap ≥ minGapCss / minGapPx, pulled `pull` m to the
// camera, fading out while the true eye grows from fade[0] to fade[1] × the floor; shapes = half spacing, height, width (m); gain
// intensity × gainCanvas (canvas tiers) or × gainBloom, easing to gainBloomLate over late; full to att[0] m, then a smoothstep to the far
// level max(kMin, lumFloor / class luminance) at att[1] m: runners never dim. trueFade: the true eyes go out here (m). prefetchMs: a menu's
// idle wait.
export const NIGHT = deepFreeze({
  variant: { high: 1, med: 2, low: 3, software: 3 },
  vision: { base: 14, perSqrt: 1.6, min: 16, max: 30, capFrom: 30, capPerLevel: 0.13, capFloor: 26, firstMeet: 0.85,
            outerBase: 12, outerGain: 8, innerGap: 12, innerMin: 4 },
  bright: { band: 1.35, inner: 4 },
  flare: { bonus: 10, seconds: 8, late: [40, 6], ahead: 28, glow: 12, color: 0xFF4A2A, intensity: 8, decay: 0.9, sparkS: 0.12, sparks: 3 },
  light: { y: 1.25, z: -0.35, pitchDeg: 7, color: 0xE8F0FF, intensity: 11.6, countRef: 60, decay: 0.35, wrap: 0.5, spec: 1,
           cookie: 0.3, spacing: 5, tanAlpha: 0.18, shadow: 0.85, widthK: 0.92, minHalfWidth: 0.25 },
  muzzle: { color: 0xFFB060, intensity: 4, range: 7, decay: 1.6, y: 1, z: -0.6, kick: 0.12, perShot: 0.02, shotCap: 20, envCap: 1.4,
            fade: 9, flicker: 0.28, flickerHz: 24 },
  gates: { rows: [0, 2, 1, 0], y: 1, ahead: 1.4, half: 4.2, range: 7.5, decay: 1.4, intensity: 1.6, maxZ: -48 },
  beams: { high: 10, med: 6, low: 3, software: 2, len: 15, radius: 2.1, gain: 0.09, color: 0xDDE8FF },
  eyes: {
    minDotCss: 2, minDotPx: 2, widthK: 1.25, minGapCss: 1.5, minGapPx: 2, pull: 0.35, fade: [1, 1.8], spawnFadeM: 4,
    shapes: { walker: [0.07, 0.068, 0.076], runner: [0.061, 0.06, 0.09], crawler: [0.085, 0.065, 0.08], brute: [0.075, 0.06, 0.092],
              spitter: [0.117, 0.094, 0.098] },
    colors: { walker: 0xFFD23A, runner: 0xFF3A2A, crawler: 0xFFD23A, brute: 0xFF7A1F, spitter: 0x9BFF3A },
    intensity: 3.2, gainCanvas: 0.3125, gainBloom: 0.6, gainBloomLate: 0.45, late: [30, 61], farBloom: 1, att: [24, 66],
    lumFloor: 0.25, kMin: 0.35, cap: 512, trueFade: [22, 32],
  },
  lowExposure: 0.15,
  blackout: { districts: ['night'], seconds: 2, flickerHz: 14 },
  sounds: { groanM: 30, groanS: 0.8, screechM: 30, roarM: 18, bed: 0.55 },
  eyesLessonM: 45, prefetchMs: 1500,
  // a district's night table: the sky lerps tintMix toward tint, then × skyK / horizonK; the fog the same lerp × fogK
  district: {
    tint: 0x1A2A55, tintMix: 0.6, skyK: 0.14, horizonK: 0.2, fogK: 0.12,
    moon: { color: 0xA8BCE8, intensity: 0.14, offset: [0.6, 6.5, 14] }, hemi: { sky: 0x2C3A5C, ground: 0x0E0E12, intensity: 0.16 },
    exposure: 1.3, bloom: { strength: 0.6, radius: 0.45 },
    grade: { shadowTint: 0x10204A, shadowMix: 0.12, highlightTint: 0xFFD8A0, saturation: 1.12, vignette: 0.5 },
    disc: { color: 0xDCE6FF, boost: 1.2, haloWide: 0.08, haloTight: 0.2, mottle: 0.35, edge: [0.9993, 0.99965], azimuthDeg: -8, elevationDeg: 11 },
    horizonWarm: 0.05, cloudK: 0.3, stars: { density: 0.012, gain: 0.8 }, skylineLit: 0.6, skylineDensity: 0.03,
    puddles: 0.25, litFraction: 0.05, windowK: 0.8, beaconK: 0.45, weatherK: 0.45, eyes: 3.2,
  },
});
// sRGB hex → linear, lerp / scale, → sRGB hex (module load only)
const nLin = (v) => (v < 0.04045 ? v * 0.0773993808 : Math.pow(v * 0.9478672986 + 0.0521327014, 2.4));
const nSrgb = (v) => (v < 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 0.41666) - 0.055);
function nightHex(hex, k) {
  const N = NIGHT.district;
  let out = 0;
  for (let s = 16; s >= 0; s -= 8) {
    let c = nLin(((hex >> s) & 255) / 255);
    c += (nLin(((N.tint >> s) & 255) / 255) - c) * N.tintMix;
    out = out * 256 + Math.round(Math.min(1, Math.max(0, nSrgb(c * k))) * 255);
  }
  return out;
}
/** District d by night (nightOf = its id; the same props, so environment re-lights its ring instead of re-laying it). */
function nightDistrict(d) {
  const N = NIGHT.district, S = d.sky, G = N.grade;
  return {
    ...d, nightOf: d.id,
    sky: { ...S, zenith: nightHex(S.zenith, N.skyK), upper: nightHex(S.upper, N.skyK), horizon: nightHex(S.horizon, N.horizonK),
           glow: nightHex(S.glow, N.horizonK), disc: { ...S.disc, ...N.disc }, horizonWarm: N.horizonWarm,
           cloud: { ...S.cloud, opacity: S.cloud.opacity * N.cloudK }, stars: N.stars,
           skyline: { ...S.skyline, lit: Math.min(S.skyline.lit, N.skylineLit), litDensity: Math.min(S.skyline.litDensity, N.skylineDensity) } },
    fog: { ...d.fog, color: d.fog.night ?? nightHex(d.fog.color, N.fogK) },
    sun: { ...N.moon, titleAzimuthDeg: d.sun.titleAzimuthDeg },
    hemi: { ...d.hemi, ...N.hemi },
    exposure: N.exposure,
    bloom: { ...d.bloom, ...N.bloom },
    grade: { ...d.grade, shadowTint: G.shadowTint, shadowMix: G.shadowMix, highlightTint: G.highlightTint,
             saturation: Math.max(G.saturation, d.grade.saturation), vignette: { ...d.grade.vignette, strength: G.vignette } },
    road: { ...d.road, puddles: Math.max(d.road.puddles, N.puddles), pools: null },
    building: { ...d.building, litFraction: N.litFraction, windowEmissive: d.building.windowEmissive * N.windowK },
    lamps: { ...d.lamps, lit: 'none' },
    beacon: { ...d.beacon, gain: d.beacon.gain * N.beaconK },
    weather: { ...d.weather, gain: d.weather.gain * N.weatherK },
    zombie: { eyesEmissive: N.eyes },
  };
}
export const NIGHT_DISTRICTS = deepFreeze(DISTRICTS.map(nightDistrict));
// the lessons and the FIELD GUIDE's NIGHT section, numbers from NIGHT
const nV = NIGHT.vision, nF = NIGHT.flare, nDebut = LEVEL_TYPES.night.debut;
export const NIGHT_TEXT = deepFreeze({
  hints: {
    'night.eyes': 'EYES IN THE DARK — RED EYES = RUNNER',
    'night.flare': `FLARE — LIGHTS THE ROAD FOR ${nF.seconds} S`,
    'night.flareLate': `FLARE — LIGHTS THE ROAD FOR ${nF.late[1]} S`,
  },
  codex: {
    sections: [{ id: 'night', ids: ['night.light', 'night.eyes', 'night.flare'] }],
    titles: { night: 'NIGHT' },
    unlock: { 'night.light': nDebut, 'night.eyes': nDebut, 'night.flare': nDebut },
    entries: {
      'night.light': { name: 'FLASHLIGHTS', line: `Only your flashlights light the road: ${nV.min} m with a few soldiers, up to ${nV.max} m with `
        + `${Math.ceil(((nV.max - nV.base) / nV.perSqrt) ** 2)} or more. The level is the same as by day.` },
      'night.eyes': { name: 'EYES', line: 'Eyes glow far beyond your light: yellow walkers and crawlers, red runners, orange brutes, green spitters.' },
      'night.flare': { name: 'FLARE', line: `At night a crate also fires a flare: +${nF.bonus} m of light for ${nF.seconds} s (${nF.late[1]} s from level ${nF.late[0]}).` },
    },
  },
});
export const NIGHT_AUDIO = deepFreeze({
  nightClick: { on: 'night:click', layers: [{ src: 'square', f: 2400, fEnd: 1400, ms: 18, attack: 1, filter: { type: 'highpass', f: 900 }, gain: 0.22 },
    { src: 'noise', ms: 24, attack: 1, filter: { type: 'bandpass', f: 3200, q: 1.4 }, gain: 0.18 }] },
  nightBed: { repeatMs: 3000, layers: [{ src: 'brown', ms: 6000, attack: 1500, decay: 2600, filter: { type: 'lowpass', f: 320 }, gain: 0.3 },
    { src: 'sine', f: 55, ms: 6000, attack: 1500, decay: 2600, gain: 0.05 }] },
  nightGroan: { on: 'night:groan', maxPerSec: 2, rateJitter: 0.12,
    layers: [{ src: 'sawtooth', f: 95, fEnd: 70, ms: 700, attack: 120, decay: 300, filter: { type: 'lowpass', f: 420 }, gain: 0.32 },
    { src: 'brown', ms: 600, attack: 100, decay: 250, filter: { type: 'bandpass', f: 380, q: 0.8 }, gain: 0.2 }] },
  nightScreech: { on: 'night:screech', coalesceMs: 40,
    layers: [{ src: 'sawtooth', f: 1300, fEnd: 850, ms: 300, filter: { type: 'bandpass', f: 1150, q: 1.5 }, gain: 0.42 }] },
  nightRoar: { on: 'night:roar', coalesceMs: 40,
    layers: [{ src: 'sawtooth', f: 66, ms: 650, attack: 30, decay: 320, shaper: 0.6, gain: 0.26 },
    { src: 'noise', ms: 650, attack: 30, decay: 320, filter: { type: 'bandpass', f: 850, q: 0.6 }, shaper: 0.6, gain: 0.3 }] },
  nightFlare: { on: 'night:flare', layers: [{ src: 'noise', ms: 900, attack: 20, decay: 200, filter: { type: 'bandpass', f: 2600, q: 0.9, fEnd: 1400 }, gain: 0.3 },
    { src: 'sine', f: 520, fEnd: 180, ms: 160, gain: 0.25 }] },
});
//
//
//
// ---- CHASE + CHASE_GEN + OBSTACLES + CHASE_TEXT + CHASE_AUDIO (r9 P2) ----
// CHASE (chase-design §1-§5): a horde chases the squad from the breach to a SAFE ZONE. CHASE_GEN feeds js/chasegen.js (the gap
// model, the spec, conversions, wrecks, the idle rule C11), CHASE the runtime (chase.js, obstacles.js, crowd block mode, the rear
// guard), OBSTACLES the wreck kinds. [[L, v], …] tables: 'lerp' interpolates (end rows held), 'step' takes the last row ≤ L.
export const CHASE_GEN = deepFreeze({
  // course 0.85 × the RUN length; the run part is fitted to eRun round5(0.8·E_boss) (its E-trace ends at 1.1 × it); the stars count
  // against eTarget round5(1.12·E_boss) (★★★ at LEVEL_TYPES.chase.starThree of it, about 0.95 E_boss: a chase has no boss to pay, so the squad must come home)
  lenFrac: 0.85, runFrac: 0.8, eEndK: 1.1, eFrac: 1.12,
  fixed: { lim: 0.6, win: 0.8 },                     // the run's fixed lines ≤ lim × eRun (levelgen's attempt score)
  breachM: 110, quietM: 50, doorsClearM: 60,         // the breach after gate 1; no wreck in the 50 m after it or the last 60 m
  // the gap (gapStep): dg/dt = push − close + sprint − stumble, g in [0, gMax]
  g0: 14, gMax: 16, gRest: 4, kRb: 0.35, danger: 2.5,     // the design count rides the band at ~6 m, a surge drags it to ~3
  c0: [[12, 1.12], [30, 1.25], [60, 1.5], [120, 1.8]],          // lerp: base closing speed (m/s)
  amp: [[12, 1.5], [30, 1.65], [60, 1.9], [120, 2.2]],         // lerp: a surge's extra closing speed for ampS s, warned warnS s ahead
  ampS: 2.5, warnS: 1.2, surgeFirstS: 10,                       // the first surge 10 s after the gap starts, then every gap ± jitter s (step)
  surgeGap: [[12, 16], [22, 15], [33, 14], [44, 13], [57, 12]], surgeJitter: [[12, 3], [57, 2]],
  double: { from: 27, chance: 0.4, lateFrom: 44, lateChance: 0.6, lagS: 3.5, amp: 0.6 },   // a second surge lagS s later at amp ×
  lastSurgeM: 180,                                             // the LAST SURGE, always, this far before the doors
  // push = pd·c0·r^pushExp·shop·weapon, r = C / the design count (pushExp [below, above] 1): on the design count a squad pushes pd ×
  // c0 and rides the band in the amber (3-8 m); under it, it loses ground but bleeds rather than falls off a cliff; over it,
  // diminishing returns. pd rises with L as the double surges come in (lerp, held after L57)
  pd: [[12, 1.5], [27, 1.55], [44, 1.65], [57, 1.7]], pushExp: [0.6, 0.25], countComp: 0.5,
  // DANGER (g < danger) claws claw[0] + claw[1]·C soldiers / s; CAUGHT (0) bites bite[0] + bite[1]·C × min(biteCap, 1 + (L − 12) / biteL)
  claw: [1, 0.015], bite: [4, 0.1], biteL: 72, biteCap: 3,
  dropM: [[12, 8], [30, 7], [60, 6]],                         // lerp: a DROP holds the horde while the road carries dropM m
  dropCooldownS: 1.0, maxCharges: 3, assistCharges: 1,         // REINFORCEMENTS: +1 DROP charge per step (C10)
  sprint: { base: 3, baseLate: 4, lateFrom: 60, maxMult: 2, deliverS: 1.5 },   // a SPRINT gate's metres, shot up to maxMult ×
  wall: { value: 1, max: 2 },                                  // a PLANK gate: +1 charge, shot to +2
  lanes: [[12, [2, 1]], [22, [3, 2]], [44, [3, 3]]],          // step: [sprint, plank] lanes
  wrecks: [[12, 1], [22, 1], [33, 1], [44, 1.5]], rubbleFrom: 33,   // step: wrecks per gap after the breach (cars, narrows; rubble from L33)
  stumble: { k: 1.0, s: 1.0, crush: 0.1 },                   // a hit: −k·v m/s for s s and crush × the squad, × the overlap share
  // the idle rule (C11; the PLAN's 0.9, aimed at 0.8 for margin): fixed lines at the expected shop and rank 10, all charges dropped
  // under dropAt, weapons fired at once, reach count 0 before idle.before × the course; repairs = side repairs per attempt
  idle: { before: 0.8, dropAt: 3, weaponS: 8, repairs: 6 },
  starThreeAt: [[57, 0.8], [62, 0.73]],                       // 1.6.0: 3★ fraction by level (step): measured skilled runs
  coins: { escapePerL: 16 },                                   // ESCAPED: 16 × L on a clear; horde kills pay nothing
});
export const CHASE = deepFreeze({
  eTargetFrac: CHASE_GEN.eFrac,                      // data.eTargetOf reads it
  rig: 'chase', rigS: 1.2, rigEnd: 'chaseEnd', glyphScale: 1.25, despawnZ: 22,
  // the horde (crowd block mode): drawn units by tier while it chases (C8), the tier cap for the pile-up at the doors; depth (m)
  crowd: { high: 700, med: 450, low: 250, sw: 200, depth: 30, halfX: 7, killDens: 3 },
  rearRows: { high: 24, med: 16, low: 10 },          // rear guard soldiers turned round (cosmetic)
  rearDepth: 0.62,                                   // the rows within this of the back row
  rear: { 'weapon.shotgun': 1.5, 'weapon.minigun': 2.0, 'weapon.rocket': 2.2, 'weapon.laser': 2.4, 'weapon.railgun': 2.6 },   // stored weapon x rear push
  zones: { safe: 0x3BE57A, chased: 0xFFB020, danger: 0xFF3B4E },   // gap > 8 / 3-8 / < 3 (the label, the ribbon)
  label: { px: 34, y: 0.4, pinFrac: 0.86 },
  ribbon: { alpha: 0.25, alphaDanger: 0.45, y: 0.03, chevronM: 1.6, crawl: 1.2 },
  barricadeZ: 1.2,                                   // a DROP barricade lands this far behind the back row
  doors: { stopS: 2.0, theatreS: 2.2 },              // at the doors the road stops over stopS
  hud: { hz: 10, counterFromM: 200, banner: 0xFF7A2F, safe: 0x3BE57A },
  heartbeatBelow: 3,
});
// Wreck kinds: x spans the logical formation must clear (tested once, at the front row): a car across one half (0.4 m past the
// centre line, so a squad that never steers trips), NARROWS (barriers on both sides), RUBBLE (the centre, from rubbleFrom).
export const OBSTACLES = deepFreeze({
  kinds: {
    carL: { spans: [[-4.2, 0.4]] }, carR: { spans: [[-0.4, 4.2]] }, rubble: { spans: [[-1.0, 1.0]] },
    narrows: { spans: [[-4.4, -1.5], [1.5, 4.4]] },
  },
  pool: 8, barricades: 2,
});
const CH_DASH = String.fromCharCode(0xA0) + '—';
const CH_DEBUT = LEVEL_TYPES.chase.debut;
export const CHASE_TEXT = deepFreeze({
  hints: {
    'chase.gap': `THEY'RE CLOSE! TAKE A » GATE OR TAP DROP`,
    'chase.sprint': `» GATE: SPRINT AHEAD${CH_DASH} SHOOT IT FOR MORE METRES`,
    'chase.wall': 'PLANK GATE: A BARRICADE FOR DROP',
    'chase.drop': 'TAP DROP!',
    'chase.wreck': `STEER AROUND WRECKS${CH_DASH} THEY TRIP YOU`,
  },
  strings: {
    chase: {
      run: 'RUN!', loose: 'THE HORDE IS LOOSE', surge: 'SURGE!', caught: 'CAUGHT!', safeAhead: 'SAFE ZONE AHEAD', escaped: 'ESCAPED!',
      toSafety: (m) => `${m} M TO SAFETY`, drop: 'DROP', tripped: 'TRIPPED!', metres: (m) => `+${m} M`,
      barricade: (n) => `+${n} BARRICADE${n === 1 ? '' : 'S'}`,
      reinforcements: (k) => `REINFORCEMENTS: +${k} BARRICADE${k === 1 ? '' : 'S'}${CH_DASH} TAP DROP`,
    },
  },
  codex: {
    sections: [{ id: 'chase', ids: ['chase.gap', 'chase.sprint', 'chase.wall', 'chase.drop', 'chase.wreck'] }],
    titles: { chase: 'THE CHASE' },
    unlock: { 'chase.gap': CH_DEBUT, 'chase.sprint': CH_DEBUT, 'chase.wall': CH_DEBUT, 'chase.drop': CH_DEBUT, 'chase.wreck': CH_DEBUT },
    entries: {
      'chase.gap': { name: 'THE GAP', line: `Metres from your back row to the horde. Your back rows fire back: more soldiers hold it off. Under ${CHASE_GEN.danger} m it claws, at 0 it bites.` },
      'chase.sprint': { name: '» SPRINT GATE', line: `Sprint ${CHASE_GEN.sprint.base} m ahead (${CHASE_GEN.sprint.baseLate} from level ${CHASE_GEN.sprint.lateFrom}); shoot it for up to ${CHASE_GEN.sprint.maxMult}×. No soldiers.` },
      'chase.wall': { name: 'PLANK GATE', line: `+${CHASE_GEN.wall.value} barricade for DROP (shot: +${CHASE_GEN.wall.max}); carry ${CHASE_GEN.maxCharges}.` },
      'chase.drop': { name: 'DROP', line: 'Slams a barricade behind you: the horde piles on it as the road carries it off. It frees a caught squad.' },
      'chase.wreck': { name: 'WRECKS', line: 'Steer around cars, rubble and barriers: a hit trips the squad (the horde closes in) and crushes some soldiers.' },
    },
  },
});
// the chase's cues (AUDIO_CUES 'on': the breach crash, a surge horn, the sprint whoosh, the DROP slam, a wreck crunch, the doors) and the heartbeat loop
export const CHASE_AUDIO = deepFreeze({
  chase_breach: { on: 'chase:breach', noAtten: true,
    layers: [{ src: 'brown', ms: 900, attack: 4, decay: 700, filter: { type: 'lowpass', f: 700 }, shaper: 0.5, gain: 0.9 },
             { src: 'sawtooth', f: 70, fEnd: 52, ms: 1100, attack: 60, decay: 800, filter: { type: 'lowpass', f: 420 }, shaper: 0.5, gain: 0.3 }] },
  chase_surge: { on: 'chase:surge', noAtten: true,
    layers: [{ src: 'sawtooth', f: hz(N.C3), ms: 380, attack: 30, decay: 260, filter: { type: 'lowpass', f: 900 }, gain: 0.3 },
             { src: 'noise', ms: 700, attack: 60, decay: 450, filter: { type: 'bandpass', f: 600, q: 0.7 }, shaper: 0.5, gain: 0.35 }] },
  chase_sprint: { on: 'chase:sprint', bus: 'reward', noTimeScale: true,
    layers: [{ src: 'noise', ms: 520, attack: 60, decay: 380, filter: { type: 'bandpass', f: 700, fEnd: 2600, q: 1.2 }, gain: 0.5 },
             { src: 'triangle', f: hz(N.E5), fEnd: hz(N.B5), ms: 240, attack: 6, gain: 0.25 }] },
  chase_drop: { on: 'chase:drop', noAtten: true,
    layers: [{ src: 'brown', ms: 260, attack: 2, decay: 200, filter: { type: 'lowpass', f: 900 }, shaper: 0.4, gain: 0.8 },
             { src: 'band', ms: 70, attack: 1, gain: 0.6 }] },
  chase_trip: { on: 'chase:trip', coalesceMs: 120,
    layers: [{ src: 'noise', ms: 220, attack: 1, decay: 160, filter: { type: 'bandpass', f: 1400, q: 0.9 }, shaper: 0.5, gain: 0.6 },
             { src: 'sine', f: 140, fEnd: 60, ms: 200, shaper: 0.4, gain: 0.45 }] },
  chase_doors: { on: 'chase:doors', noAtten: true,
    layers: [{ src: 'square', f: 110, fEnd: 70, ms: 420, attack: 2, decay: 380, filter: { type: 'lowpass', f: 700 }, shaper: 0.4, gain: 0.45 },
             { src: 'brown', ms: 700, attack: 2, decay: 600, filter: { type: 'lowpass', f: 500 }, shaper: 0.5, gain: 0.9 }] },
  chase_heart: { repeatMs: 720,
    layers: [{ src: 'sine', f: 62, fEnd: 48, ms: 120, attack: 4, decay: 100, gain: 0.55 },
             { src: 'sine', f: 58, fEnd: 44, ms: 110, delayMs: 200, attack: 4, decay: 90, gain: 0.4 }] },
});
//
//
//
// ---- ESCORT + ESCORT_GEN + ESCORT_TEXT + ESCORT_AUDIO (r9 P3) ----
// 1.5.0 ESCORT (escort-design.txt, PLAN-1.5.0 C1-C6, C10, C11, C13; js/escort.js runs it, js/escortgen.js builds its script).
// Tables are [[L, v], …]: grab / climberShare / splitShare / laneChanges lerp, the others step (the last row at or below L).
const escortStep = (t, L) => { let r = t[0]; for (let i = 1; i < t.length && t[i][0] <= L; i++) r = t[i]; return r; };
export const ESCORT = deepFreeze({
  // the truck: lane centre ±x (not the ±2 lane: the far rail's climbers stay on a 360-wide screen), rear / length / half-width (m,
  // squad frame), a lane change's smoothstep (s; a feint's), the blinkers before it (s), the bed floor and the cab's length
  truck: { x: 1.6, rearZ: -7, length: 5, halfW: 1.0, changeS: 2.2, zigS: 1.4, blinkS: 1.5, bedY: 1.0, cabL: 1.6 },
  // climber slots (x, z from the truck centre): rear L / R, mid L / R, front L / R; a climber slides slideS to its slot, hangs climbY
  // up, pitched climbPitch (rad) over the rail
  slots: [[-1.2, 2.0], [1.2, 2.0], [-1.25, 0], [1.25, 0], [-1.25, -2.0], [1.25, -2.0]],
  slideS: 0.4, climbY: 0.55, climbPitch: 0.55,
  // following (escort._stepFollow): the start (firstS) and each lane change (blinkers to its end + graceS) are one gate decision
  // once the steering target travels the assist's minTravelM and ends within tolM of the truck's lane
  follow: { tolM: 1.0, graceS: 1.0, firstS: 5 },
  // the grab gauge (s on a slot before a survivor is dragged off), lerped on L, flat after the last row
  grab: [[18, 2.6], [24, 2.4], [34, 2.1], [48, 1.8], [60, 1.6], [120, 1.3], [150, 1.2]],
  // plates: the stock at the start (debut / after), + the checkpoint's, + perStep per REINFORCEMENTS step (PLAN C10), HP per level
  // band (step), a brute swing's cost
  plates: { start: 1, debutStart: 2, checkpoint: 1, perStep: 1, hp: [[18, 4], [30, 3], [50, 2]], bruteCost: 2 },
  // brutes hold the front and swing on zombies' brute timers: before `from` a swing only breaks a plate, from it a swing takes a
  // survivor while no plate covers a front slot (1.5.0 cut L34's truck hunters, PLAN cut order 1)
  brute: { from: 28 },
  // survivors on the truck (start, boarding at the checkpoint) per level band (step): the stars count the delivered against the sum
  survivors: [[18, 8, 6], [30, 10, 6], [45, 10, 8], [60, 12, 8], [120, 14, 10]],
  survivorsOf: (L) => { const r = escortStep(ESCORT_SURV, L); return r[1] + r[2]; },
  // coins on a clear: perSurvivorL × L per survivor delivered; the score terms
  coins: { perSurvivorL: 0.5 },                         // P4 pay check: at 1.0 a design clear paid ~1.2x the same level as a RUN
  score: { delivered: 150, noLoss: 500 },
  apcAhead: 2.4,                                         // the APC's gap ahead of the squad (troops.setPlacement): clear of the tailgate
  // the bed: figures drawn (2 rows of up to 6), the rows' z from the truck centre, the x step; a delivered figure's hop and the tick (s)
  bed: { rows: [0.75, 1.65], dx: 0.3, max: 12, hopS: 0.9, tickS: 0.12, palette: [0xFFD23A, 0xFF8A2A, 0x3AD8FF, 0xFF6FB0, 0xF4F4F0, 0xA6F23A] },
  props: { appearZ: -75, cpX: 3.4 },                      // the checkpoint post (its x) and the safe-zone gate ride in from appearZ
  // HUD: the count over the cab (label2 slot, px, height, colours: plenty / the last few), the ribbon (m ahead, width, rows),
  // banner colour and seconds, events at hz
  hud: { slot: 0, px: 46, y: 3.1, color: 0x6CFF9A, low: 0xFF5A4A, lowAt: 3, ribbonM: 50, ribbonW: 1.6, ribbonRows: 26,
    banner: 0x3FD07A, bannerS: 2.2, hz: 10 },
  lessons: { plateAt: 0.5 },                             // a grab ring past this fill with plates in stock teaches PLATE
  // the look (sRGB; models.js builds the truck, plates and props, the survivor class): white rescue livery with a green stripe
  look: {
    truck: { body: 0xEDEDE8, stripe: 0x3FD07A, chassis: 0x2E3238, glass: 0x1C2430, bed: 0x4A4E54, bumper: 0x6E737A, tail: 0x9A1E1E,
      light: 0xFFF2C8, blink: 0xFFB020 },
    plate: { sheet: 0x8E969E, rivet: 0x50565E },
    props: { bag: 0xB59A6A, bag2: 0x9E8558, pole: 0x9A9EA4, flag: 0x3FD07A, lamp: 0xFFF0C0, wall: 0x6E6A60 },
    survivor: { legs: 0x3A4E78, shoes: 0x2A2A2A, shirt: 0xF4F4F0, skin: 0xE0B48C, hair: 0x3A2A1E,
      limb: { uFreq: 2.6, uLegAmp: 0.12, uArmAmp: 0.7, uArmRest: 0.5, uBobAmp: 0.05, uRecoil: 0 } },
    ribbon: 0x5CFF8A, ring: 0xFF3B3B,
  },
});
const ESCORT_SURV = ESCORT.survivors;
export const ESCORT_GEN = deepFreeze({
  // extra walkers per wave that head for the truck (a share of the wave's population; the wave itself is unchanged), a climber's
  // walker HP per soldier of the design count where it reaches the truck (the shop's live HP scale applies as to any wave), the
  // gauntlet's share, the fewest per wave
  climberShare: [[18, 0.35], [24, 0.38], [34, 0.42], [48, 0.47], [60, 0.5], [120, 0.55]],
  climberHpE: 0.3, gauntletShare: 0.6, climberMin: 2,
  splitShare: [[18, 0.3], [24, 0.38], [34, 0.45], [48, 0.52], [60, 0.55], [120, 0.6]],
  laneChanges: [[18, 2], [24, 3], [34, 4], [48, 5], [60, 6], [120, 8]],
  zigFrom: 48,                                           // a double lane change (a feint) in a wave-free gap
  bruteEvery: 3,                                         // from ESCORT.brute.from every 3rd wave with brutes sends one at the truck
  // the gauntlet: [L, metres, bursts] (step); its horde = round((15 + L) × mult) capped; the last burst reaches the truck ≥ tailS
  // before the safe zone
  gauntlet: [[18, 120, 6], [24, 130, 6], [34, 150, 7], [48, 170, 8], [60, 180, 9], [120, 200, 10]],
  gauntletMult: 1.5, gauntletCap: 60, tailS: 4,
  run: { fixed: { lim: 99, win: 99 } },                 // generateRunSteps options: the boss caps off (PLAN C11)
  // the idle rule (E1 / E4): every fixed line (x 0, ±2.1) loses ≥ margin × T with every plate (start + checkpoint + 3 steps) used
  // perfectly; a rail is covered when a formation column (half-width at the line's count, + slack) reaches it; each side is
  // uncovered for ≥ uncoveredMin of the truck mass. Repair: + shareStep on the waves a failing line leaves uncovered, ≤ shareMax.
  check: { margin: 1.3, uncoveredMin: 0.45, slack: 0.5, lines: [0, -2.1, 2.1], shareStep: 0.08, shareMax: 0.75, passes: 8 },
  // the route search: candidates; a change starts gapM after the truck passes a gate (waveM after a wave reaches it) and ends
  // armedM before the next gate is armed; the opener's first `aligned` events are on the pick's side
  route: { candidates: 160, gapM: 10, waveM: 6, armedM: 6, aligned: 2 },
  checkpoint: { lo: 0.4, hi: 0.6 },
});
//
//
//
// ---- ESCORT_TEXT (P3): lessons (HINTS), banners and labels (STRINGS.escort), its FIELD GUIDE section ----
const ESC_NB = String.fromCharCode(0xA0), ESC_DASH = ESC_NB + '—';
export const ESCORT_TEXT = deepFreeze({
  hints: {
    'escort.climber': 'SHOOT THE CLIMBERS BEFORE THEY GRAB SOMEONE',
    'escort.lane': 'THE GREEN LINE SHOWS WHERE THE TRUCK GOES',
    'escort.plate': 'TAP PLATE TO KNOCK IT OFF AND ARMOR THAT SIDE',
    'escort.checkpoint': `CHECKPOINT${ESC_DASH} MORE SURVIVORS AND A PLATE`,
    'escort.brute': `BRUTES RIP SURVIVORS OFF${ESC_DASH} PLATE THE FRONT`,
  },
  strings: {
    escort: {
      checkpoint: 'CHECKPOINT', safeZone: 'SAFE ZONE', gauntlet: 'GAUNTLET!', safeAhead: 'SAFE ZONE AHEAD', start: 'GET THEM HOME',
      plate: 'PLATE', plus: (n) => `+${n} PLATE${n === 1 ? '' : 'S'}`, minus: (n) => `−${n}`, lost: (n) => `LOST ${n}`,
      roll: (a, b, n) => `${a} → ${b} (+${n})`, delivered: (d, t) => `Delivered${ESC_NB}${d} of${ESC_NB}${t}${ESC_DASH} lost${ESC_NB}${t - d}`,
    },
  },
  codex: {
    sections: [{ id: 'escort', ids: ['escort.truck', 'escort.climb', 'escort.plate', 'escort.checkpoint'] }],
    titles: { escort: 'THE ESCORT' },
    unlock: { 'escort.truck': LEVEL_TYPES.escort.debut, 'escort.climb': LEVEL_TYPES.escort.debut, 'escort.plate': LEVEL_TYPES.escort.debut,
      'escort.checkpoint': LEVEL_TYPES.escort.debut },
    entries: {
      'escort.truck': { name: 'RESCUE TRUCK', line: 'It drives its own route in one half of the road; the green line shows where it goes next. Stay in its half to guard it.' },
      'escort.climb': { name: 'CLIMBERS', line: 'A zombie that reaches the truck climbs on. When its red ring fills it drags a survivor off: shoot it first.' },
      'escort.plate': { name: 'PLATES', line: `Tap PLATE to knock off the climber nearest a grab and bolt a steel sheet on its slot (${ESCORT.plates.hp[0][1]} hits, fewer on later levels).` },
      'escort.checkpoint': { name: 'CHECKPOINT', line: 'Halfway, more survivors climb aboard and you get a plate. Then comes the gauntlet, and the safe zone.' },
    },
  },
});
//
//
//
// ---- HARD (1.6.0, P3): mods[i] = mask bit i ----
// 1.9.1: `soft` = the steps on a CHASE and, from level `from`, on an ESCORT. A squad that falls behind there loses more every second (the
// horde bites, the truck is stripped), and the full steps, tuned on L42 / L44 only, let a strong player home in 1 try of 10; acid is normal.
export const HARD = deepFreeze({
  unlock: 30, from: 10, base: 0.15,
  mods: ['GLASS', 'TIGHT', 'THICK', 'FUSE'], pay: [0.3, 0.25, 0.3, 0.2],
  kill: 1.6, claw: 1.5, ring: 1.25, fill: 3, step: 1.15, hp: 1.25, hpRamp: { at: 45, perL: -0.01, min: 1.1, max: 1.4 }, surge: 1.15, chase: 1.2, fuseS: 3,
  soft: {
    chase: { from: 10, kill: 1, claw: 1.25, fill: 3.5, step: 1.08, chase: 1.1 },
    escort: { from: 45, kill: 1, ring: 1.1, fill: 3.75, step: 1.04, hp: 1.05 },
  },
  bit: { kill: 1, claw: 1, ring: 1, fill: 2, step: 2, hp: 4, surge: 4, chase: 4 },   // the mod bit each factor needs
  noBoss: ['chase', 'escort'],
});
/** What factor k is on level L of type base with its mod on (THICK's HP goes by level; a chase has THICK in its surges only). */
export function hardOf(k, L, base) {
  const s = HARD.soft[base], r = HARD.hpRamp;
  if (s && L >= s.from && s[k]) return s[k];
  return k !== 'hp' ? HARD[k] : base === 'chase' ? 1 : base === 'escort' ? r.min : Math.min(r.max, Math.max(r.min, HARD.hp + r.perL * (L - r.at)));
}
export function hardPay(m) { let p = m ? 1 + HARD.base : 1; for (let i = 0; i < HARD.pay.length; i++) if (m & (1 << i)) p += HARD.pay[i]; return p; }
//
//
//
export const HARD_TEXT = deepFreeze({
  strings: {
    hard: {
      pay: (k, x) => `${k}${ESC_NB}· PAY${ESC_NB}×${x.toFixed(2)}`, newMark: `${ESC_NB}· NEW${ESC_NB}MARK`, chip: (p) => `HARD +${p}%`, thick: (b, p) => b === 'chase' ? `Surges ${p} % stronger` : `Zombies ${p} % tougher`, glass: (b, x) => b === 'chase' ? `Claws bite ${x}× harder` : b === 'escort' ? `Grabs fill ${x}× faster` : `Hazards hit ${x}× harder`,
      shop: `Rank 10 is the standard from L${HARD.unlock}. HARD levels leave a mark and pay more.`,
      tight: (x) => `+ gates fill to ${x}× (not ${GATE_RULES.plus.capMult}×)`, fuse: `Boss enrages ${HARD.fuseS} s sooner`, view: (n, k) => `HARD ${n} · IRON ${k}`,   // 1.7.1
    },
  },
});
//
//
//
// the truck's cues (escort.js emits escort:* with x / z): the horn before a lane change, a grab (a pitched-up screech), a plate
// bolted on (a clank), a plate broken, the checkpoint (reward bus) and one rising tick per survivor delivered
export const ESCORT_AUDIO = deepFreeze({
  escortHorn: { on: 'escort:horn', noAtten: true,
    layers: [{ src: 'square', f: hz(N.A4), ms: 220, attack: 8, decay: 90, filter: { type: 'lowpass', f: 1800 }, gain: 0.24 },
             { src: 'square', f: hz(N.F4), ms: 260, delayMs: 240, attack: 8, decay: 120, filter: { type: 'lowpass', f: 1800 }, gain: 0.24 }] },
  escortGrab: { on: 'escort:grab', coalesceMs: 60,
    layers: [{ src: 'sawtooth', f: 1900, fEnd: 1250, ms: 340, attack: 6, decay: 200, filter: { type: 'bandpass', f: 1700, q: 1.6 }, gain: 0.4 },
             { src: 'triangle', f: 880, fEnd: 520, ms: 300, delayMs: 30, gain: 0.18 }] },
  escortPlate: { on: 'escort:plate', coalesceMs: 50,
    layers: [{ src: 'square', f: 330, fEnd: 270, ms: 140, attack: 1, decay: 100, filter: { type: 'bandpass', f: 1500, q: 2 }, gain: 0.36 },
             { src: 'sine', f: 90, fEnd: 70, ms: 200, gain: 0.3 }, { src: 'band', ms: 50, attack: 1, gain: 0.5 }] },
  escortBreak: { on: 'escort:break', coalesceMs: 60,
    layers: [{ src: 'noise', ms: 180, attack: 1, decay: 120, filter: { type: 'bandpass', f: 3200, fEnd: 1200, q: 1.2 }, gain: 0.45 },
             { src: 'square', f: 220, fEnd: 120, ms: 160, filter: { type: 'lowpass', f: 1200 }, gain: 0.2 }] },
  escortCheckpoint: { on: 'escort:checkpoint', bus: 'reward', noTimeScale: true,
    layers: [{ src: 'triangle', f: hz(N.C5), ms: 120, attack: 4, gain: 0.45 }, { src: 'triangle', f: hz(N.E5), ms: 120, delayMs: 110, attack: 4, gain: 0.45 },
             { src: 'triangle', f: hz(N.G5), ms: 220, delayMs: 220, attack: 4, decay: 160, gain: 0.45 }] },
  escortTick: { on: 'escort:delivered', bus: 'reward', noTimeScale: true, ladder: { semitones: 1, windowMs: 400 },
    layers: [{ src: 'triangle', f: hz(N.E5), ms: 80, attack: 3, gain: 0.35 }] },
});
//
//
//
// ---- merge lists (P0) ----
export const TEXT_REGIONS = Object.freeze({ TYPES_TEXT, HORDE_TEXT, NIGHT_TEXT, CHASE_TEXT, ESCORT_TEXT, HARD_TEXT });
export const AUDIO_REGIONS = Object.freeze({ HORDE_AUDIO, NIGHT_AUDIO, CHASE_AUDIO, ESCORT_AUDIO });
const textParts = (k, c) => Object.values(TEXT_REGIONS).map((t) => (c ? t[k] && t[k][c] : t[k]) || []);
const textOf = (k, c) => Object.assign({}, ...textParts(k, c));
const textList = (k, c) => [].concat(...textParts(k, c));

// ==== AUDIO_CUES =============================================================================
// GDD §13 cue recipes; ARCHITECTURE §6.13 / §8.8 / §11. audio.js interprets EXACTLY this vocabulary:
//
// Cue = {
//   bus:        'sfx' | 'gun' | 'reward'     default 'sfx'; the cue's layers are summed into that bus ('reward', round 3 AUD-10: the
//                                            post-compressor reward bus, MUSIC.buses.reward — the compressed bed dips under it;
//                                            round 4: pass_up, hup, flip and the five weapon stings)
//   noAtten:    true                         positional cue panned by x but never distance-attenuated by z (round 4: flip)
//   layers:     Layer[]                       every layer starts at t0 + delayMs and runs independently
//   coalesceMs: ms                            at most one instance per coalesceMs per key (audio keys `tick` per gate, `crunch` globally)
//   stackDb:    { per, cap }                  coalesced extra instances add `per` dB each, capped (crunch: +3 dB per extra kill, cap +9)
//   maxPerSec:  n                             voice limiter for this cue name (extra plays are dropped)
//   rateJitter: fraction                      ± random pitch multiplier per play, from ctx.rngFx (shot: ±8 %)
//   countDb:    { per, db, cap }              +db dB per `per` units of opts.count, capped (shot: +1 dB per 8 shooters, cap +12)
//   voices:     { max, perN, detune }         chorus: n = min(max, ceil(opts.count / perN)) copies, each detuned ± detune (fraction)
//               (+ gainExp, spread)           per-voice gain 1/n^gainExp (default 0.35); spread (round 3, AUD-10): each voice gets its own
//                                            StereoPanner across ±spread (slots alternate sides; √2 pan-law compensation), one voice stays centred
//   ladder:     { semitones, windowMs }       a play within windowMs of the previous one is pitched +semitones higher (resets after the window)
//   pitchRule:  { base, perUnit, min, max }   f = clamp(base + perUnit · opts.value, min, max) replaces the layers' f (tick: value − base)
//   repeatMs:   ms                            informational: the emitter re-triggers the cue at this interval (ticktock)
//   noTimeScale: true                         reward / UI sting: built at rate 1 and never re-pitched by slow-mo (round 2, AUD-4)
//   prerender:  { variants, at }              round 5: rendered once by audio.js's own interpreter into an OfflineAudioContext (warm-up,
//                                            behind the boot bar); a play then costs one AudioBufferSource instead of its layer chains.
//                                            One buffer per at-entry [pitch, stretch] (default [[1, 1]]) × chorus size (1 … voices.max)
//                                            × variants (random onsets / detune / noise offsets; a deterministic instance renders one).
//                                            Used when the play's stretch matches and its pitch is within MUSIC.prerender.pitchTol, at
//                                            rate 1 (or noTimeScale); anything else is synthesised live as before
//   (cue-specific extras read by audio.js: roar.bossIntroPitch / bossDeathPitch / bossDeathStretch / bossVolume,
//    thud.bossStompPitch, thip.bossPitch)
// }
// Layer = {
//   src:     'sine' | 'square' | 'triangle' | 'sawtooth'   OscillatorNode
//            'noise' | 'brown' | 'band'                      AudioBufferSourceNode from the pre-rendered 1 s buffers (MUSIC.noise):
//                                                            white, brown, and white → band-pass (1.2 kHz, Q 0.7)
//   f:       Hz (oscillators; ignored for buffers)
//   fEnd:    Hz — exponential ramp from f to fEnd across fMs (default: across the whole `ms`)
//   fMs:     ms the pitch ramp takes
//   ms:      total length; gain envelope = linear attack (attack ms) → exponential decay to −60 dB finishing at ms
//   attack:  ms (default 2)
//   decay:   ms at which the decay starts (default = attack, i.e. decay right after the attack)
//   gain:    0..1 linear (default 1); opts.volume multiplies
//   delayMs: start offset inside the cue (default 0)
//   filter:  { type: 'lowpass' | 'highpass' | 'bandpass', f, q (default 1), fEnd (exponential ramp across the layer) }   at most one per layer
//   shaper:  0..1 WaveShaper drive (roar)
//   detune:  cents (constant offset)
// }
// opts passed to audio.play(name, { volume, pitch, pos, detune, count, value }) — `pitch` multiplies every f and buffer rate (boss-death roar: 0.4).
export const AUDIO_CUES = deepFreeze({
  ...Object.assign({}, ...Object.values(AUDIO_REGIONS)),
  // ---- gunfire / hits ----
  shot: { bus: 'gun', maxPerSec: JUICE.caps.voicedShotsPerSec, rateJitter: 0.08, countDb: { per: 8, db: 1, cap: 12 },
          layers: [{ src: 'band', ms: 40, attack: 1, gain: 0.8 },                                      // white noise 40 ms → band-pass 1.2 kHz Q 0.7 (pre-rendered)
                   { src: 'sine', f: 180, fEnd: 60, ms: 60, gain: 0.6 }] },                           // + sine 180 → 60 Hz over 60 ms
  thip: { maxPerSec: 20, bossPitch: 0.7, layers: [{ src: 'noise', ms: 20, filter: { type: 'bandpass', f: 2000, q: 1.2 }, gain: 0.5 }] },   // bossPitch: hits on the boss
  crunch: { coalesceMs: 50, stackDb: { per: 3, cap: 9 },
            layers: [{ src: 'brown', ms: 80, attack: 1, filter: { type: 'lowpass', f: 800 }, gain: 1.0 }] },   // brown noise 80 ms → low-pass 800, gain spike
  // Round 2 (AUD-6): ugh / thud / roar / pop / screech / hup merge duplicates within 40 ms into one instance, +2 dB per extra (cap +6)
  ugh: { coalesceMs: 40, stackDb: { per: 2, cap: 6 }, layers: [{ src: 'sawtooth', f: 180, fEnd: 120, ms: 90, gain: 0.5 }] },
  splat: { layers: [{ src: 'noise', ms: 100, filter: { type: 'lowpass', f: 2000, fEnd: 300 }, gain: 0.7 }] },
  screech: { coalesceMs: 40, stackDb: { per: 2, cap: 6 },
             layers: [{ src: 'sawtooth', f: 1400, fEnd: 900, ms: 250, filter: { type: 'bandpass', f: 1200, q: 1.5 }, gain: 0.5 }] },
  // roar (round 2, AUD-7): layer gains 0.9 / 0.4 → 0.4 / 0.2 (an accent inside the mix, not +20 dB over it); the boss intro /
  // death roars (no pos, so no distance attenuation) also play at bossVolume. boss:intro pitch bossIntroPitch; boss:dead (J16
  // "roar at rate 0.4") pitch bossDeathPitch, lengthened ×bossDeathStretch (600 ms → 1.5 s, filling the 1.2 s slow-mo).
  // Round 3 (GDD §13 phone-band rule; the brute telegraph J11 lost 13.5 dB through a 400 Hz high-pass): sub sawtooth 0.4 → 0.3, the noise is
  // band-passed at 900 Hz (q 0.6) instead of low-passed and raised 0.2 → 0.36, + a saturated 140 Hz sawtooth band-passed at 800 Hz (0.42):
  // phone loss −7 dB (boss intro / death −7 / −6), full-band RMS −3 dB (brute) / −1 dB (boss roars), +3 to +7 dB through a phone speaker.
  // Round 5 (r4-release §7 item 3, the boss-arrival frame at 4× CPU): pre-rendered at the brute pitch 1 and the boss-intro pitch 0.6 (2 variants,
  // the noise offset): the intro roar is 2 nodes instead of 9 + 3 pooled WaveShapers. The boss-death roar plays under the slow-mo rate: live.
  roar: { coalesceMs: 40, stackDb: { per: 2, cap: 6 }, bossIntroPitch: 0.6, bossDeathPitch: 0.4, bossDeathStretch: 2.5, bossVolume: 0.4,
          prerender: { variants: 2, at: [[1, 1], [0.6, 1]] },
          layers: [{ src: 'sawtooth', f: 70, ms: 600, attack: 20, decay: 300, shaper: 0.6, gain: 0.3 },
                   { src: 'noise', ms: 600, attack: 20, decay: 300, filter: { type: 'bandpass', f: 900, q: 0.6 }, shaper: 0.6, gain: 0.36 },
                   { src: 'sawtooth', f: 140, ms: 600, attack: 20, decay: 300, filter: { type: 'bandpass', f: 800, q: 0.7 }, shaper: 0.6, gain: 0.42 }] },
  // thud (round 2, AUD-11): the 60 Hz sine is saturated (shaper 0.3: odd harmonics from 180 Hz up) and trimmed to 0.5; the knock is
  // 90 ms of the 1.2 kHz band noise (low-pass 1.8 kHz) so the brute bite (J11) keeps its identity on a phone speaker (−4 dB, was −17).
  // bossStompPitch: the boss slam / stomp landing.
  thud: { coalesceMs: 40, stackDb: { per: 2, cap: 6 }, bossStompPitch: 0.6,
          layers: [{ src: 'sine', f: 60, ms: 150, shaper: 0.3, gain: 0.5 }, { src: 'band', ms: 90, attack: 1, decay: 25, filter: { type: 'lowpass', f: 1800 }, gain: 1.0 }] },
  // round 7 (r7 teaching:3 item 5): the boss's wind-up — a rising two-tone warning at the START of every telegraphed boss attack
  // (slam / charge / lane / car / stomp; the landing thud stays), so the danger is heard before it lands, not only when it does.
  // Triangles in the 660–990 Hz band survive a phone speaker (GDD §13 phone-band rule); twins attacking together merge (40 ms)
  warn: { coalesceMs: 40, stackDb: { per: 2, cap: 4 },
          layers: [{ src: 'triangle', f: 660, fEnd: 990, ms: 120, gain: 0.5 }, { src: 'triangle', f: 990, ms: 120, delayMs: 140, gain: 0.5 }] },
  // ---- gates ----
  tick: { coalesceMs: JUICE.caps.tickCoalesceMs, pitchRule: { base: 620, perUnit: 6, min: 620, max: 2200 },   // f = clamp(620 + 6·(value − base), 620, 2200)
          layers: [{ src: 'sine', f: 620, ms: 40, attack: 2, decay: 5, gain: 0.5 }] },                        // 40 ms, attack 2 ms, exp decay ≈ 35 ms
  max: { layers: [{ src: 'triangle', f: 880, ms: 80, gain: 0.6 }, { src: 'triangle', f: 1320, ms: 120, delayMs: 80, gain: 0.6 }] },
  // flip (round 2, AUD-9): held over the whole 150 ms sweep (attack 10, decay from 110 ms), wider band (q 0.8), gain 1.0.
  // Round 4 (lead decision 1a: J5 reads ≥ 6 dB over the gunfire bed like the gate pass): reward bus, noAtten (a flip 35 m ahead lost
  // 5 dB to distance), noise 1.0 → 0.57 + a triangle 330 → 1 320 Hz sweep (1.0) under it — tonal energy holds the crest at 6.5 dB, so
  // the loudest 50 ms is −11.1 dBFS unpanned (≈ −13.5 behind its centred StereoPanner) with peaks ≤ −4.6 dBFS (noise alone would
  // need peaks at the limiter for that loudness).
  flip: { bus: 'reward', noAtten: true,
          layers: [{ src: 'noise', ms: 150, attack: 10, decay: 110, filter: { type: 'bandpass', f: 300, fEnd: 3000, q: 0.8 }, gain: 0.57 },
                   { src: 'triangle', f: 330, fEnd: 1320, ms: 150, attack: 10, decay: 110, gain: 1.0 }] },
  // whomp (round 2, AUD-11): sub sines 0.9 → 0.35 / 0.25 + a sawtooth 180 → 153 Hz band-passed at 600 Hz (its 360–1 000 Hz harmonics)
  // and a 60 ms band-noise thump, so the gate step (J4) survives a phone speaker (−7 dB, was −33)
  whomp: { layers: [{ src: 'sine', f: 90, fEnd: 90 * 0.85, ms: 250, gain: 0.35 }, { src: 'sine', f: 45, fEnd: 45 * 0.85, ms: 300, gain: 0.25 },   // pitch drop 15 %
                    { src: 'sawtooth', f: 180, fEnd: 180 * 0.85, ms: 250, filter: { type: 'bandpass', f: 600, q: 0.7 }, gain: 0.8 },
                    { src: 'band', ms: 60, attack: 1, decay: 10, gain: 0.5 }] },
  // pass_up (round 2, AUD-10: 0.45 → 0.8). Round 3 (AUD-10): on the reward bus (it skips the bus compressor, which held the pass 3–5 dB over
  // the gunfire whatever its gain); each note held 30 ms (attack 6), ≈ 8 dB more energy at the same peak; the arpeggio
  // starts 15 ms after the pass so its first onset does not stack on the gate coin's; noTimeScale like the other reward stings.
  // Round 5: pre-rendered (deterministic: one buffer): 2 nodes per positive pass instead of 13.
  pass_up: { bus: 'reward', noTimeScale: true, prerender: { variants: 1 },
             layers: [{ src: 'square', f: hz(N.C5), ms: 60, delayMs: 15, attack: 6, decay: 30, filter: { type: 'lowpass', f: 1800 }, gain: 0.8 },
                      { src: 'square', f: hz(N.E5), ms: 60, delayMs: 75, attack: 6, decay: 30, filter: { type: 'lowpass', f: 1800 }, gain: 0.8 },
                      { src: 'square', f: hz(N.G5), ms: 60, delayMs: 135, attack: 6, decay: 30, filter: { type: 'lowpass', f: 1800 }, gain: 0.8 },
                      { src: 'square', f: hz(N.C6), ms: 60, delayMs: 195, attack: 6, decay: 30, filter: { type: 'lowpass', f: 1800 }, gain: 0.8 }] },   // C5 E5 G5 C6
  pass_down: { layers: [{ src: 'square', f: hz(N.G4), ms: 120, filter: { type: 'lowpass', f: 1500 }, gain: 0.45 },
                        { src: 'square', f: hz(N.CS4), ms: 120, delayMs: 120, filter: { type: 'lowpass', f: 1500 }, gain: 0.45 }] },   // G4 → C#4
  // hup (round 2, AUD-10: gain 0.9, held 40 ms). Round 3 (AUD-10): reward bus, the crowd's answer right after the arpeggio (delayMs 255:
  // its peaky chorus never stacks on a note); per-voice gain 1/n^0.2 (8 voices ≈ +5 dB over one); voices spread across ±0.7
  // pan (one voice centred, a big gain reads wide).
  // Round 5 (r4-audio needsOtherGroup 1a, lead decision): pre-rendered per chorus size 1 … 8, 2 variants each (stereo; the voices' random
  // detune and onsets): a big pass's chorus is 2 nodes instead of 33 (≈ 10 ms at 4× CPU per big pass before), same graph, same timbre.
  hup: { bus: 'reward', coalesceMs: 40, stackDb: { per: 2, cap: 6 }, voices: { max: 8, perN: 4, detune: 0.04, gainExp: 0.2, spread: 0.7 },
         prerender: { variants: 2 },
         layers: [{ src: 'sawtooth', f: 220, ms: 70, attack: 10, decay: 40, delayMs: 255, filter: { type: 'bandpass', f: 700, q: 1.0 }, gain: 0.7 }] },   // N voices = min(8, N/4), ±4 %
  // ---- pickups / specials ----
  pop: { coalesceMs: 40, stackDb: { per: 2, cap: 6 }, layers: [{ src: 'sine', f: 600, fEnd: 900, ms: 60, gain: 0.6 }] },
  jingle: { layers: [{ src: 'triangle', f: hz(N.E5), ms: 90, gain: 0.5 }, { src: 'triangle', f: hz(N.G5), ms: 90, delayMs: 90, gain: 0.5 },
                     { src: 'triangle', f: hz(N.B5), ms: 90, delayMs: 180, gain: 0.5 }] },                                             // E5 G5 B5
  // Round 4, all five stings (lead decision 1a: J13 reads ≥ 6 dB over the gunfire bed like the gate pass): reward bus (no bus
  // compression; the bed dips MUSIC.duck.bedOnReward under them), holds lengthened and a tonal layer carrying the level, so each sting's
  // loudest 50 ms is −12.4 to −12.7 dBFS isolated with peaks ≤ −4.6 dBFS (crest ≤ 8 dB: the noise-led round-2 recipes had 10–15 dB and
  // would have needed peaks at the limiter for the same loudness). Offline: the game's interpreter + chain, 12 seeds.
  // sting_shotgun (round 2, AUD-9): 1.2 kHz band noise → low-pass 2.5 kHz + a sine 140 → 60 Hz body (was a 600 Hz low-passed white
  // noise that lost ≈ 97 % of its power, 11–15 dB under the other stings; brown noise measured −9 dB on a phone speaker).
  // Round 4: noise and body held 60 ms (was 30 / 2), + a square 320 → 140 Hz "chk" low-passed 1.5 kHz.
  sting_shotgun: { bus: 'reward',
                   layers: [{ src: 'band', ms: 120, attack: 2, decay: 60, filter: { type: 'lowpass', f: 2500 }, gain: 0.43 },
                            { src: 'sine', f: 140, fEnd: 60, ms: 120, decay: 60, gain: 0.39 },
                            { src: 'square', f: 320, fEnd: 140, ms: 90, attack: 2, decay: 40, filter: { type: 'lowpass', f: 1500 }, gain: 0.39 }] },
  // sting_minigun: 4 shots at 50 ms (band noise held 25 ms, attack 3 — round 4) + a square 220 → 660 Hz spin-up whine low-passed 1.4 kHz
  // across the burst (round 4: the 40 ms shots alone read 15 dB crest, and a 50 ms window held one shot)
  sting_minigun: { bus: 'reward',
                   layers: [{ src: 'band', ms: 40, attack: 3, decay: 25, gain: 0.47 }, { src: 'sine', f: 180, fEnd: 60, ms: 60, decay: 30, gain: 0.26 },
                            { src: 'band', ms: 40, delayMs: 50, attack: 3, decay: 25, gain: 0.47 }, { src: 'sine', f: 180, fEnd: 60, ms: 60, delayMs: 50, decay: 30, gain: 0.26 },
                            { src: 'band', ms: 40, delayMs: 100, attack: 3, decay: 25, gain: 0.47 }, { src: 'sine', f: 180, fEnd: 60, ms: 60, delayMs: 100, decay: 30, gain: 0.26 },
                            { src: 'band', ms: 40, delayMs: 150, attack: 3, decay: 25, gain: 0.47 }, { src: 'sine', f: 180, fEnd: 60, ms: 60, delayMs: 150, decay: 30, gain: 0.26 },
                            { src: 'square', f: 220, fEnd: 660, ms: 210, attack: 15, decay: 180, filter: { type: 'lowpass', f: 1400 }, gain: 0.52 }] },
  // sting_rocket: sine 300 → 60 Hz + mid-band noise + sawtooth (round 2, AUD-11); round 4: held 150 / 100 / 120 ms, tonal layers up, noise down
  sting_rocket: { bus: 'reward',
                  layers: [{ src: 'sine', f: 300, fEnd: 60, ms: 400, decay: 150, gain: 0.53 },
                           { src: 'band', ms: 400, decay: 100, filter: { type: 'lowpass', f: 1500, fEnd: 300 }, gain: 0.38 },
                           { src: 'sawtooth', f: 600, fEnd: 240, ms: 300, decay: 120, filter: { type: 'lowpass', f: 1500 }, gain: 0.44 }] },
  // sting_rail (round 3): held 60 ms, q 2 → 1.2 (it sat 4 dB under the other stings); round 4: noise 1.0 → 0.52 + a triangle
  // 1 760 → 220 Hz fall (0.83) under the sweep
  sting_rail: { bus: 'reward',
                layers: [{ src: 'noise', ms: 300, attack: 2, decay: 60, filter: { type: 'bandpass', f: 8000, fEnd: 200, q: 1.2 }, gain: 0.52 },
                         { src: 'triangle', f: 1760, fEnd: 220, ms: 300, attack: 2, decay: 80, gain: 0.83 }] },
  // sting_laser: 1 200 + 1 207 Hz, a 7 Hz beat (round 4: reward bus, 0.4 → 0.37)
  sting_laser: { bus: 'reward',
                 layers: [{ src: 'sine', f: 1200, ms: 400, attack: 10, decay: 250, gain: 0.37 }, { src: 'sine', f: 1207, ms: 400, attack: 10, decay: 250, gain: 0.37 }] },
  ticktock: { repeatMs: 500, layers: [{ src: 'sine', f: 1000, ms: 30, gain: 0.4 }] },
  rocket: { layers: [{ src: 'noise', ms: 350, attack: 5, filter: { type: 'lowpass', f: 2500, fEnd: 150 }, gain: 0.9 },                   // J21 launch + burst
                     { src: 'sine', f: 140, fEnd: 40, ms: 350, gain: 0.8 }] },
  rail: { layers: [{ src: 'noise', ms: 80, attack: 1, filter: { type: 'bandpass', f: 4000, fEnd: 400, q: 1.5 }, gain: 1.0 },              // J21 deep crack
                   { src: 'sine', f: 160, fEnd: 40, ms: 260, gain: 0.45 },
                   { src: 'sawtooth', f: 480, fEnd: 200, ms: 200, filter: { type: 'lowpass', f: 1500 }, gain: 0.4 }] },                  // + mid-band body (round 2, AUD-11)
  crack: { layers: [{ src: 'noise', ms: 30, filter: { type: 'bandpass', f: 3000, q: 2 }, gain: 0.9 }, { src: 'sine', f: 900, fEnd: 300, ms: 80, gain: 0.6 }] },   // hero sniper
  explosion: { layers: [{ src: 'brown', ms: 500, attack: 5, filter: { type: 'lowpass', f: 1200, fEnd: 120 }, gain: 0.6 }, { src: 'sine', f: 90, fEnd: 30, ms: 450, gain: 0.4 },   // APC blast
                        { src: 'band', ms: 350, attack: 3, decay: 40, filter: { type: 'lowpass', f: 1800, fEnd: 400 }, gain: 1.0 }] },          // + mid-band burst (round 2, AUD-11)
  // ---- boss ----
  crash: { layers: [{ src: 'noise', ms: 300, filter: { type: 'highpass', f: 1500 }, gain: 0.7 },
                    { src: 'sine', f: 523, ms: 400, attack: 1, gain: 0.5 }, { src: 'sine', f: 711, ms: 400, attack: 1, gain: 0.5 }, { src: 'sine', f: 947, ms: 400, attack: 1, gain: 0.5 }] },   // metallic
  // fanfare (round 2, AUD-4): noTimeScale — it follows the boss's burst (fx._celebrate), inside the 1.2 s slow-mo, and must stay in C major
  // Round 5: pre-rendered (deterministic, noTimeScale): its deferred build is 2 nodes instead of 37.
  fanfare: { noTimeScale: true, prerender: { variants: 1 },
             layers: [{ src: 'triangle', f: hz(N.C5), ms: 110, gain: 0.5 }, { src: 'triangle', f: hz(N.E5), ms: 110, delayMs: 110, gain: 0.5 },
                      { src: 'triangle', f: hz(N.G5), ms: 110, delayMs: 220, gain: 0.5 }, { src: 'triangle', f: hz(N.C6), ms: 110, delayMs: 330, gain: 0.5 },
                      { src: 'triangle', f: hz(N.E6), ms: 110, delayMs: 440, gain: 0.5 }, { src: 'triangle', f: hz(N.G6), ms: 220, delayMs: 550, gain: 0.5 },
                      { src: 'sawtooth', f: hz(N.C3), ms: 110, filter: { type: 'lowpass', f: 800 }, gain: 0.35 },                     // sawtooth bass, two octaves down
                      { src: 'sawtooth', f: hz(N.E3), ms: 110, delayMs: 110, filter: { type: 'lowpass', f: 800 }, gain: 0.35 },
                      { src: 'sawtooth', f: hz(N.G3), ms: 110, delayMs: 220, filter: { type: 'lowpass', f: 800 }, gain: 0.35 },
                      { src: 'sawtooth', f: hz(N.C4), ms: 110, delayMs: 330, filter: { type: 'lowpass', f: 800 }, gain: 0.35 },
                      { src: 'sawtooth', f: hz(N.E4), ms: 110, delayMs: 440, filter: { type: 'lowpass', f: 800 }, gain: 0.35 },
                      { src: 'sawtooth', f: hz(N.G4), ms: 220, delayMs: 550, filter: { type: 'lowpass', f: 800 }, gain: 0.35 }] },
  // ---- 1.8.0: goo and blows (fx.js plays each with the effect it belongs to). noAtten: the boss is 12 m ahead and they carry his scenes; the
  // energy lies at 500–2 500 Hz for a phone's speaker. goo: a wet smack and a drip; goo_big: the same with a throat and three drips (0.7 = his
  // burst); landing: heavy, with gravel; whistle: a soldier thrown by a blow, one per blow; bonk: his head bounces, each time a little higher
  goo: { noAtten: true, coalesceMs: 60, stackDb: { per: 2, cap: 4 },
         layers: [{ src: 'noise', ms: 110, attack: 3, filter: { type: 'bandpass', f: 1900, fEnd: 420, q: 2.5 }, gain: 1.0 },
                  { src: 'sine', f: 560, fEnd: 190, ms: 90, attack: 3, gain: 0.35 },
                  { src: 'sine', f: 640, fEnd: 1350, ms: 45, delayMs: 85, attack: 4, gain: 0.22 }] },
  goo_big: { noAtten: true, noTimeScale: true, coalesceMs: 80, prerender: { variants: 2, at: [[1, 1], [0.7, 1]] },
             layers: [{ src: 'noise', ms: 320, attack: 4, decay: 40, filter: { type: 'bandpass', f: 1700, fEnd: 320, q: 1.6 }, gain: 1.0 },
                      { src: 'sawtooth', f: 210, fEnd: 75, ms: 260, attack: 5, decay: 60, filter: { type: 'bandpass', f: 950, fEnd: 380, q: 1.2 }, gain: 0.7 },
                      { src: 'sine', f: 440, fEnd: 120, ms: 180, attack: 3, gain: 0.3 },
                      { src: 'sine', f: 520, fEnd: 1150, ms: 55, delayMs: 190, attack: 5, gain: 0.25 },
                      { src: 'sine', f: 400, fEnd: 900, ms: 60, delayMs: 270, attack: 5, gain: 0.22 },
                      { src: 'sine', f: 700, fEnd: 1500, ms: 45, delayMs: 340, attack: 5, gain: 0.16 }] },
  armour: { noAtten: true, coalesceMs: 80, prerender: { variants: 2 },
            layers: [{ src: 'noise', ms: 50, attack: 1, decay: 14, filter: { type: 'bandpass', f: 2600, q: 1.4 }, gain: 0.9 },
                     { src: 'square', f: 1240, fEnd: 560, ms: 90, attack: 1, decay: 20, filter: { type: 'bandpass', f: 1500, q: 1 }, gain: 0.4 },
                     { src: 'noise', ms: 80, delayMs: 60, attack: 1, decay: 20, filter: { type: 'bandpass', f: 1600, q: 1.4 }, gain: 0.8 },
                     { src: 'triangle', f: 940, fEnd: 330, ms: 160, delayMs: 60, attack: 1, decay: 20, gain: 0.35 }] },
  landing: { noAtten: true, noTimeScale: true, coalesceMs: 80, prerender: { variants: 2 },
             layers: [{ src: 'band', ms: 200, attack: 2, decay: 40, filter: { type: 'lowpass', f: 1700, fEnd: 350 }, gain: 0.8 },
                      { src: 'sine', f: 105, fEnd: 42, ms: 340, attack: 3, shaper: 0.4, gain: 0.3 },
                      { src: 'sawtooth', f: 230, fEnd: 95, ms: 220, attack: 3, filter: { type: 'bandpass', f: 620, q: 0.8 }, gain: 0.45 },
                      { src: 'noise', ms: 260, delayMs: 90, attack: 30, filter: { type: 'highpass', f: 2600 }, gain: 0.1 }] },
  whistle: { noAtten: true, coalesceMs: 600,
             layers: [{ src: 'sine', f: 1900, fEnd: 620, ms: 480, attack: 25, decay: 300, gain: 0.19 }] },
  hiss: { noAtten: true, coalesceMs: 200,   // the Spitter Queen, claws open
          layers: [{ src: 'noise', ms: 620, attack: 40, decay: 260, filter: { type: 'bandpass', f: 5200, q: 1.2, fEnd: 2600 }, gain: 0.8 },
                   { src: 'sawtooth', f: 210, fEnd: 90, ms: 420, attack: 30, decay: 160, filter: { type: 'bandpass', f: 1300, q: 1.5 }, gain: 0.3 }] },
  kettle: { noAtten: true, noTimeScale: true,   // the Juggernaut is about to burst: a whistle that rises
            layers: [{ src: 'sine', f: 620, fEnd: 2600, ms: 640, attack: 320, decay: 600, gain: 0.25 },
                     { src: 'noise', ms: 640, attack: 320, decay: 600, filter: { type: 'highpass', f: 2600 }, gain: 0.12 }] },
  bonk: { noAtten: true, noTimeScale: true, coalesceMs: 60, ladder: { semitones: 3, windowMs: 1500 },
          layers: [{ src: 'sine', f: 520, fEnd: 390, fMs: 40, ms: 170, attack: 1, gain: 0.5 },
                   { src: 'triangle', f: 1410, fEnd: 1100, fMs: 30, ms: 70, attack: 1, gain: 0.33 },
                   { src: 'band', ms: 14, attack: 1, gain: 0.35 }] },
  // sneeze: the head of the Colossus, full of dust (form_colossus.js)
  sneeze: { noAtten: true,
            layers: [{ src: 'noise', ms: 280, decay: 60, filter: { type: 'bandpass', f: 3800, fEnd: 700, q: 0.8 }, gain: 1.0 },
                     { src: 'sawtooth', f: 330, fEnd: 120, ms: 220, filter: { type: 'bandpass', f: 950 }, gain: 0.5 }] },
  pfft: { noAtten: true, noTimeScale: true,   // the round one of the Hulk Twins loses his air
          layers: [{ src: 'sawtooth', f: 130, fEnd: 48, ms: 950, decay: 500, filter: { type: 'bandpass', f: 1300, fEnd: 500, q: 0.9 }, gain: 0.7 },
                   { src: 'noise', ms: 950, decay: 500, filter: { type: 'bandpass', f: 2400, fEnd: 900, q: 1 }, gain: 0.4 }] },
  // ---- results / meta ----
  // 1.9.0 (scenes.js): the sun comes up: fifths and a ninth on A, one voice after another, from dark to bright; no third: neither the results' chime (A major) nor the
  // menu's pad (A minor), which a skip lets in, rubs against it. Then three birds
  dawn: { on: 'scene:dawn', noTimeScale: true, layers: [
    ...[[110, 0, 0.09], [220, 0, 0.1], [329.6, 450, 0.09], [493.9, 950, 0.06], [659.3, 1400, 0.045], [987.8, 1900, 0.02]]
      .map(([f, delayMs, gain]) => ({ src: 'triangle', f, delayMs, attack: 1100, decay: 1900, ms: 4500 - delayMs, gain, filter: { type: 'lowpass', f: 500, fEnd: 2200, q: 0.5 } })),
    ...[[3100, 4300, 2300, 0.06], [4300, 3500, 2400, 0.06], [3300, 4600, 2560, 0.06], [2700, 3700, 3250, 0.04], [3900, 3000, 3360, 0.04]]
      .map(([f, fEnd, delayMs, gain]) => ({ src: 'sine', f, fEnd, delayMs, attack: 12, ms: 70, gain }))] },
  chime3: { noTimeScale: true, layers: [{ src: 'triangle', f: 880, ms: 150, gain: 0.5 }, { src: 'triangle', f: 1109, ms: 150, delayMs: 150, gain: 0.5 }, { src: 'triangle', f: 1319, ms: 150, delayMs: 300, gain: 0.5 }] },
  // drone_down (round 2, AUD-11): low-pass 400 → 1 200 Hz, gain 0.7 → 0.45, + a square an octave up band-passed at 800 Hz so the game-over
  // drop (J18) reads on a phone speaker (−5 dB, was −15)
  drone_down: { layers: [{ src: 'sawtooth', f: 110, fEnd: 55, ms: 1200, attack: 10, decay: 600, filter: { type: 'lowpass', f: 1200 }, gain: 0.45 },
                         { src: 'square', f: 220, fEnd: 110, ms: 1200, attack: 10, decay: 600, filter: { type: 'bandpass', f: 800, q: 0.7 }, gain: 0.5 }] },
  coin: { ladder: { semitones: 1, windowMs: MUSIC.coinLadderMs }, layers: [{ src: 'sine', f: 1760, ms: 80, gain: 0.45 }, { src: 'sine', f: 2637, ms: 50, gain: 0.3 }] },
  // round 7 (r7 teaching:6): the medic's tick (+n soldiers every TROOPS.medic.every s while below par) is heard — a soft rising
  // fifth E5 → B5 on the sfx bus, quiet (it is a status tick under the gunfire, not a reward); ≤ 2 per second
  heal: { maxPerSec: 2, layers: [{ src: 'sine', f: hz(N.E5), ms: 90, attack: 6, gain: 0.32 }, { src: 'sine', f: hz(N.B5), ms: 120, delayMs: 70, attack: 6, gain: 0.26 }] },
  ui_tap: { noTimeScale: true, layers: [{ src: 'sine', f: 880, ms: 40, gain: 0.4 }] },
  ui_buy: { noTimeScale: true, layers: [{ src: 'triangle', f: hz(N.C5), ms: 100, gain: 0.5 }, { src: 'triangle', f: hz(N.E5), ms: 100, delayMs: 100, gain: 0.5 }] },
  ui_star: { noTimeScale: true, layers: [{ src: 'triangle', f: 1319, ms: 120, gain: 0.5 }] },
});

// ==== HINTS ==================================================================================
// GDD §11 / §1.1 tutorial hints; ARCHITECTURE §8.8 / §6.16 (once ever, persisted by save.markHint).
// Round 7 (r7, teaching:3 / :5 / :6, cross-WP contract B → D): copy that quotes a number reads it from the tables above —
// the bosses, the brute, the specials and the gates are retuned between rounds, and a literal would silently drift. These
// small local helpers (module load only) template HINTS, STRINGS.boss and the FIELD GUIDE (STRINGS.codex).
const pctOf = (f) => Math.round(f * 100);                              // 0.6 → 60
const numTxt = (v) => String(Math.round(v * 100) / 100);               // 1.5 → "1.5", 4 → "4"
const BOSS_ARCH = BOSSES.archetypes;
const P2_PCT = pctOf(BOSSES.phaseThresholds[0]);                       // phase 2 at 60 % HP
const P3_PCT = pctOf(BOSSES.phaseThresholds[1]);                       // phase 3 at 25 % HP
/** The first onEnter action of `arch`'s phase index `i` that carries `key` (spawn / attack / shield / platesOff), or null. */
function phaseAction(arch, i, key) {
  const ph = BOSS_ARCH[arch] && BOSS_ARCH[arch].phases ? BOSS_ARCH[arch].phases[i] : null;
  const acts = ph && ph.onEnter ? ph.onEnter : null;
  if (!acts) return null;
  for (let k = 0; k < acts.length; k++) if (acts[k][key] !== undefined) return acts[k];
  return null;
}
/** A phase's own attack interval (s). */
const phaseInterval = (arch, i) => BOSS_ARCH[arch].phases[i].interval;
const NB = String.fromCharCode(0xA0);                                  // no-break space (hint / card line breaks)
// round-3 FTUE: a no-break space before each em dash, so a two-line hint breaks after the dash ("… ACID —" / "SHOOT …"),
// never with a line that starts with it
const DASH = NB + '—';
export const HINTS = deepFreeze({
  ...textOf('hints'),
  steer: 'DRAG TO STEER',
  steerDesktop: 'DRAG OR ← → TO STEER',                 // shown instead of `steer` with a fine pointer / no touch (ui)
  shoot: 'SHOOT THE GATE!',
  more: 'MORE SOLDIERS!',
  // r7 (teaching:1): what a bite costs (ZOMBIES.walker.bite) — 'ZOMBIES BITE!' said neither the cost nor who bites; armed
  // by L1's wave A and (LEVELS.curve.biteHintLevels) the first wave of L2 / L3, kept armed until a bite shows it (level)
  bite: `EACH ZOMBIE THAT TOUCHES YOU KILLS ${ZOMBIES.walker.bite === 1 ? 'A SOLDIER' : ZOMBIES.walker.bite + ' SOLDIERS'}`,
  x2: n => `×${n > 1 ? n : 2} MULTIPLIES YOUR SQUAD`,   // QA LVL-33: template (level passes the pass's effective multiplier), gate glyph ×
  tryx2: 'TRY THE ×2 NEXT TIME',                        // QA LVL-33: U+00D7, the gates' operator glyph
  crate: 'GRAB THE CRATE',
  // r7 (teaching:4 part 4): the lesson is the flip — "or avoid it" read as "red gates are traps"
  red: `RED TAKES SOLDIERS${DASH} SHOOT IT TO TURN IT BLUE`,
  // round-4 (r3 FTUE §6.2): level shows this when the first ÷ lane spawns. Round 7 (r7, explain:5): a shot ÷ gate climbs to
  // the grey ×1 and stops there (GATE_RULES.div.stepFraction.flipBlock ≥ 1: the ×2 flip needs more than one armed window)
  // — the old "… → ×1 → ×2" promised a ×2 that never comes. A template: level passes the gate's divisor d (2 or 3) and the
  // ladder from there (GATE_RULES.div.ladder) is printed. No-break spaces leave one break opportunity, after the colon (2
  // lines at 390 px, 1 at 585), since #hint-text's text-wrap: balance otherwise splits "SHOOT ÷ TO / CANCEL …"
  div: (d) => {
    const ladder = GATE_RULES.div.ladder;
    let from = ladder.indexOf(d > 1 ? d : 2);
    if (from < 0) from = 0;
    const rungs = [];
    for (let i = from; i < ladder.length; i++) rungs.push((ladder[i] > 1 ? '÷' : '×') + ladder[i]);
    return `SHOOT${NB}÷${NB}TO${NB}CANCEL${NB}IT: ${rungs.join(NB + '→' + NB)}${NB}(NO${NB}LOSS)`;
  },
  // r7 (teaching:3): the squad shoots the boss by itself (FIRE.bossAimRange) — "SHOOT THE BOSS" asked for an action the
  // player cannot take; dodging the attacks is the player's job
  boss: `YOUR SQUAD SHOOTS THE BOSS${DASH} DODGE ITS ATTACKS`,
  bossFire: 'FIRE YOUR STORED WEAPON AT THE BOSS!',     // r7 (teaching:3): at boss:fight with a weapon stored (campaign)
  // r7 (teaching:3): one lesson per telegraphed attack, shown the moment it starts (priority: it cuts a normal hint), the
  // first time with a slow-mo (JUICE.slowmo.bossTutorial). Every slam is escapable (WP-B: ring radius ≤ the 2.1 m steer
  // reach − a margin), so "steer out of it" is always true; a stomp hits everyone
  'dodge.slam': 'RED RING = SLAM! STEER OUT OF IT',
  'dodge.charge': 'RED STRIPE = CHARGE! STEER OUT OF IT',
  'dodge.car': 'RED BAND = FLYING CAR! STEER OUT OF IT',
  'dodge.acid': 'GREEN CIRCLES = ACID! STEER AWAY FROM THEM',   // the Queen's spit / rain and a spitter's first glob (teaching:7)
  // r7 fix: a stomp has no dodge; the player's one lever is a stored weapon. r7 fix round 2: a template — level passes
  // weapons.storedCount, and the lever is named only with a weapon in the FIRE button ("FIRE A STORED WEAPON AT HIM" with
  // nothing stored asked for an action the player could not take, L10; GDD §11)
  'boss.stomp': (stored) => (stored > 0 ? `STOMPS HIT EVERYONE${DASH} FIRE A STORED WEAPON AT HIM` : `STOMPS HIT EVERYONE${DASH} THEY CANNOT BE DODGED`),
  // r7 (teaching:3): the phase changes, by base archetype (twins → hulk, prime → colossus), templated from BOSSES
  'boss.hulk.2': `PHASE 2: HE CHARGES${DASH} WATCH THE RED STRIPE`,
  'boss.hulk.3': `PHASE 3: HE SLAMS EVERY ${numTxt(phaseInterval('hulk', 2))} SECONDS`,
  'boss.spitterQueen.2': `PHASE 2: ACID RAIN${DASH} KEEP MOVING`,
  'boss.spitterQueen.3': (() => {
    const sp = phaseAction('spitterQueen', 2, 'spawn');
    const n = sp && sp.spawn ? sp.spawn.crawler | 0 : 0;
    return n > 0 ? `PHASE 3: ${n} CRAWLERS${DASH} SHE SPITS FASTER` : 'PHASE 3: SHE SPITS FASTER';
  })(),
  'boss.juggernaut.2': 'PHASE 2: LANE CHARGES AND A THROWN CAR',
  'boss.juggernaut.3': (() => {
    const a = phaseAction('juggernaut', 2, 'platesOff');
    return `ARMOR OFF! HE TAKES ${numTxt(a && a.damageMult > 0 ? a.damageMult : 1)}× DAMAGE`;
  })(),
  // r7 fix: the squad's fire breaks the shield by itself ("KEEP SHOOTING" asked for an action the player cannot take, the reason
  // 'boss' was rewritten); what the player CAN do is fire a stored weapon at it
  'boss.colossus.2': `SHIELD UP! YOUR SQUAD'S FIRE BREAKS IT${DASH} A STORED WEAPON HELPS`,
  'boss.colossus.3': `PHASE 3: AN ATTACK EVERY ${numTxt(phaseInterval('colossus', 2))} SECONDS`,
  // r7 (teaching:7 part 2): name the circles — the green acid mark read as a heal pad
  spitter: `SPITTERS LOB ACID${DASH} GREEN CIRCLES MARK WHERE IT LANDS`,
  single: `NO WAY AROUND${DASH} SHOOT IT DOWN`,
  // r7 fix round 3 (walker): the brute SWINGS (its amber swipe arc, the FIELD GUIDE, GDD §6.1) — "KEEP BITING" was 1.2.2's word
  brute: `BRUTES KEEP SWINGING${DASH} FOCUS FIRE`,
  // r7 (teaching:1 part 3): runners and crawlers are named at their solo introduction (levelgen sets ev.hint for every type
  // with a HINTS entry), like the brute and the spitter
  runner: `RUNNERS ARE FAST AND CHASE YOU${DASH} SHOOT THEM FIRST`,
  crawler: `CRAWLERS STAY LOW${DASH} THEY LUNGE THE LAST ${numTxt(ZOMBIES.crawler.lunge.dist)}${NB}M`,
  // r7 (lead decision, the tester's L9 spike): the first lesser-evil pair (− | ÷ or two reds) — both lanes cost soldiers. r7 fix
  // round 2: '… OR SHOOT THE RED ONE BLUE' named one red lane where both are red (and a ÷ only climbs to ×1): 'cancel' is
  // the div lesson's word for both; level takes the caption down once a lane stops hurting (a − flipped, a ÷ at ×1)
  lesser: `BOTH LANES HURT${DASH} TAKE THE SMALLER LOSS, OR SHOOT ONE TO CANCEL IT`,
  toll: `BOSS TOLL${DASH} MAX CUTS YOUR SQUAD DOWN TO IT. PAY THE ONE THAT COSTS LESS`,
  // r7 (lead decision): the first special delivered on a generated level, the moment the squad marker reaches its gold
  // diamond on the progress bar (the tester read them as checkpoints). Words, not the ◆ glyph: neither game font serves
  // U+25C6 (a fallback-font lookup is a first-show hitch, the round-1 ☠ lesson)
  specials: 'A GOLD DIAMOND ON THE BAR = A SPECIAL IS COMING',
  // round-3 FTUE: the first pickup of each special names it (hint id = item id, once ever; a duplicate never shows it) —
  // a new HUD pill, a shield counter or a new trooper appeared with no word on what it does
  'weapon.shotgun': 'SHOTGUN! WIDE SPREAD, SHORT RANGE',
  'weapon.minigun': 'MINIGUN! TRIPLE FIRE RATE',
  'weapon.rocket': 'ROCKETS! THEY BLAST WHOLE GROUPS',
  'weapon.railgun': 'RAILGUN! EACH BOLT PIERCES THE ROAD',
  'weapon.laser': 'LASERS! BEAMS PIERCE EVERY ZOMBIE',
  'gear.armor': 'ARMOR! EACH PLATE STOPS A BITE',
  'gear.magnet': 'MAGNET! COINS FLY TO YOU',
  'gear.chip': 'FIRE-RATE CHIP! SHOOT FASTER',
  'gear.booster': 'DAMAGE BOOST! BULLETS HIT HARDER',
  'troop.sniper': 'A SNIPER JOINS YOUR SQUAD!',
  // r7 (teaching:6): what the red-cross disc does, from TROOPS.medic (it heals only while the squad is below the level's par)
  'troop.medic': `A MEDIC JOINS${DASH} +${pctOf(TROOPS.medic.pct)}${NB}% SOLDIERS EVERY ${numTxt(TROOPS.medic.every)}${NB}S WHILE YOU ARE LOW`,
  'troop.flamer': 'A FLAMETHROWER JOINS YOUR SQUAD!',
  'troop.drone': 'A DRONE TURRET JOINS YOUR SQUAD!',
  // r8 (P1T): the Horde run's kit items (PICKUPS.eventItems)
  'item.kit': `+${PICKUPS.eventItems['item.kit'].kits} REPAIR KIT FOR THE HOLD`,
  'item.kit2': `+${PICKUPS.eventItems['item.kit2'].kits} REPAIR KITS FOR THE HOLD`,
  'troop.apc': 'AN APC JOINS\u00A0— IT SOAKS UP BITES',
  // round 6: the first weapon ever stored (weapon:stored; level shows it once ever) — the FIRE button bottom-right starts
  // it. It shows before that weapon's own name hint (weapon:stored is emitted before item:pickup); text only — the touch
  // icon's side arrows mean "drag", and the pulsing button beside the pill is the pointer
  fire: 'TAP FIRE TO USE IT',                           // r7 fix: the button is FIRE in every other string (and on itself)
  // round 7 (r7, controls:4 / teaching:8): shown instead of `fire` with a fine pointer / no touch, like steerDesktop (ui) —
  // "TAP" told a desktop player nothing, and Space was never named
  fireDesktop: 'CLICK FIRE OR PRESS SPACE TO USE IT',
});

// ==== CODEX ==================================================================================
// Round 7 (r7, teaching:5 / :6 / :7, explain:5): the FIELD GUIDE (#scr-guide) — every control, gate, pickup, special,
// zombie and boss, with what it does in numbers read from the tables above (cross-WP contract B → D: BOSSES, the brute,
// the specials and the prices are retuned between rounds; no number is copied into a literal). Built at module load.
//   sections  the guide's order (section id → entry ids; level._codexSeen and ui use these ids)
//   unlock    the first level an entry can be met on (its row reads "MEET IT ON LEVEL n" until it is met or reached):
//             a special's own `unlock` (PICKUP_SCHEDULE delivers it on that level), a zombie type's `unlock` (its solo
//             introduction), a boss's first level in BOSSES.rotation; entries without one are open from the start
//   legacy    once-ever hint ids that prove a pre-round-7 save already met an entry (ui's one-time migration marks such
//             rows — and every row whose unlock level the save has passed — seen AND read, so an old profile is not flooded
//             with NEW tags); a special's own id is its hint id
//   cards     entries that get a NEW card (#newcard) at their first encounter, before the choice (a purple item lane at its
//             spawn, a crate's item at its pickup, the first MAX, the first grey ×1); the others are only marked seen
const CODEX_ITEMS = Object.freeze({
  weapons: ['weapon.shotgun', 'weapon.minigun', 'weapon.rocket', 'weapon.railgun', 'weapon.laser'],
  gear: ['gear.armor', 'gear.magnet', 'gear.chip', 'gear.booster'],
  troops: ['troop.sniper', 'troop.medic', 'troop.flamer', 'troop.drone', 'troop.apc'],
});
const CODEX_BOSSES = ['hulk', 'spitterQueen', 'juggernaut', 'colossus', 'hulkTwins', 'colossusPrime'];
/** The data entry of an item id ('weapon.rocket' → WEAPONS.rocket), or null. */
function itemOf(id) {
  const dot = id.indexOf('.');
  const cat = id.slice(0, dot), key = id.slice(dot + 1);
  return cat === 'weapon' ? WEAPONS[key] : cat === 'gear' ? GEAR[key] : cat === 'troop' ? TROOPS[key] : null;
}
const codexUnlock = {};
for (const k in CODEX_ITEMS) for (const id of CODEX_ITEMS[k]) codexUnlock[id] = itemOf(id).unlock;
for (const t of ZOMBIES.common.types) codexUnlock['zombie.' + t] = ZOMBIES[t].unlock;
for (const a of CODEX_BOSSES) { const i = BOSSES.rotation.indexOf(a); if (i >= 0) codexUnlock['boss.' + a] = i + 1; }
// r8 (P1T): the kit items on the 1.4.0 map: the crate from the Horde debut, the KITS ×2 lane from kitsLaneFrom
codexUnlock['item.kit'] = LEVEL_TYPES.horde.debut;
codexUnlock['item.kit2'] = nextLevelOfType('horde', HORDE_GEN.run.kitsLaneFrom, { horde: true });
codexUnlock['gate.toll'] = 16;   // 1.7
codexUnlock['mode.hard'] = HARD.unlock;
const codexLegacy = {
  'ctl.steer': ['steer'], 'ctl.fire': ['fire'], 'gate.plus': ['shoot', 'more'], 'gate.minus': ['red'], 'gate.mult': ['x2', 'tryx2'],
  'gate.div': ['div'], 'gate.single': ['single'], 'pickup.crate': ['crate'], 'zombie.walker': ['bite'], 'zombie.brute': ['brute'],
  'zombie.spitter': ['spitter'], 'boss.hulk': ['boss'],
};
for (const k in CODEX_ITEMS) for (const id of CODEX_ITEMS[k]) codexLegacy[id] = [id];
export const CODEX = deepFreeze({
  sections: [
    { id: 'controls', ids: ['ctl.steer', 'ctl.fire', 'ctl.pause', 'ctl.mute'] },
    { id: 'gates', ids: ['gate.plus', 'gate.max', 'gate.minus', 'gate.mult', 'gate.div', 'gate.zero', 'gate.item', 'gate.single', 'gate.guards', 'gate.toll'] },
    { id: 'pickups', ids: ['pickup.crate', 'pickup.coins', 'coins', 'pickup.duplicate', 'item.kit', 'item.kit2'] },
    { id: 'weapons', ids: CODEX_ITEMS.weapons.slice() },
    { id: 'gear', ids: CODEX_ITEMS.gear.slice() },
    { id: 'troops', ids: CODEX_ITEMS.troops.slice() },
    { id: 'zombies', ids: ZOMBIES.common.types.map((t) => 'zombie.' + t) },
    { id: 'bosses', ids: CODEX_BOSSES.map((a) => 'boss.' + a).concat(['boss.valve', 'mode.hard']) },   // HARD: the skull icon
    { id: 'hud', ids: ['hud.progress', 'hud.bossbar', 'hud.stars', 'hud.fire', 'hud.shield', 'hud.pills'] },
    ...textList('codex', 'sections'),
  ],
  unlock: { ...textOf('codex', 'unlock'), ...codexUnlock },
  legacy: { ...textOf('codex', 'legacy'), ...codexLegacy },
  cards: CODEX_ITEMS.weapons.concat(CODEX_ITEMS.gear, CODEX_ITEMS.troops, ['coins', 'gate.max', 'gate.zero', 'item.kit', 'item.kit2'], textList('codex', 'cards')),
});

// r7 (teaching:3): the name card's tagline per archetype — the Colossus names its attack cycle and its shield threshold
// from BOSSES (cycle words by attack kind), Prime its tougher shield (shieldHits against the Colossus's)
const ATTACK_WORD = { slam: 'SLAM', spit3: 'ACID', rain: 'ACID RAIN', charge: 'CHARGE', lane: 'CHARGE', stomp: 'STOMP', car: 'CAR' };
const BOSS_TAGLINES = {
  hulk: 'DODGE HIS SLAM · HE CHARGES LATER',
  spitterQueen: 'ACID FROM ABOVE · STEER OUT OF THE CIRCLES',
  juggernaut: 'ARMORED · STOMPS HIT EVERYONE',
  colossus: (() => {
    const words = (BOSS_ARCH.colossus.cycle || []).map((k) => ATTACK_WORD[k] || k.toUpperCase()).join(' · ');
    return phaseAction('colossus', 1, 'shield') ? `${words}${DASH} A SHIELD AT ${P2_PCT}${NB}%` : words;
  })(),
  hulkTwins: 'TWO HULKS · ONE HP BAR',
  colossusPrime: (BOSS_ARCH.colossusPrime.shieldHits || 0) > (BOSS_ARCH.colossus.shieldHits || 0)
    ? 'A STRONGER COLOSSUS · A TOUGHER SHIELD' : 'A STRONGER COLOSSUS',
};

// r7 (teaching:5): the guide's copy. Each entry: name (the row's title, and the NEW card's), line (the row's text), card (the
// NEW card's short line, for CODEX.cards entries). Every number is read from the tables above.
const W = WEAPONS, G = GEAR, T = TROOPS, Z = ZOMBIES, GR = GATE_RULES;
const hulk0 = BOSS_ARCH.hulk.phases[0];
const slamOf = (s) => `a red ring (${numTxt(s.radius)} m) fills for ${numTxt(s.telegraph)} s — steer out of it`;
const killsTxt = (a) => (a.killsPct > 0 ? `${pctOf(a.killsPct)} % of your squad (at least ${a.min | 0})` : `${a.kills | 0}`);
const bruteSwing = Z.brute.swing;
const bruteKills = bruteSwing.killsFrac > 0
  ? `${pctOf(bruteSwing.killsFrac)} % of your squad (1–${Z.brute.bite})`        // WP-B (balance:5): a swing scaled to a small squad
  : `${Z.brute.bite} soldiers`;
const spitKills = `${Z.spitter.spit.kills} soldier${Z.spitter.spit.kills === 1 ? '' : 's'} (${Z.spitter.spit.kills2} from level ${Z.spitter.spit.kills2FromLevel})`;
const ladderTxt = GR.div.ladder.map((d) => (d > 1 ? '÷' : '×') + d).join(' → ');
const CODEX_STRINGS = {
  title: 'FIELD GUIDE',
  kicker: 'NEW',                                     // the NEW card's kicker and a row's NEW tag
  lockedName: '???',
  locked: (L) => `MEET IT ON LEVEL ${L}`,
  sections: { ...textOf('codex', 'titles'), controls: 'CONTROLS', gates: 'GATES', pickups: 'PICKUPS', weapons: 'WEAPONS', gear: 'GEAR', troops: 'TROOPS',
              zombies: 'ZOMBIES', bosses: 'BOSSES', hud: 'ON SCREEN' },
  notes: {
    weapons: `Stored in the FIRE button (${PICKUPS.weaponSlots} at most) — start one when you want.`,
    troops: 'They join for the rest of the level, one of each.',
    zombies: 'A zombie that touches your squad kills soldiers and dies (a brute keeps swinging). Zombies that walk past you do nothing.',
    bosses: `Every level ends with a boss; your squad shoots it by itself. Skull levels (every 5th: ${BOSSES.milestones.join(', ')} …) are district finales: +${pctOf(BOSSES.milestoneMult - 1)} % boss HP.`,
  },
  entries: {
    ...textOf('codex', 'entries'),
    // controls
    'ctl.steer': { name: 'STEER', line: 'Drag anywhere, A / D or ← / →, or a gamepad stick. The squad slides to where you steer.' },
    'ctl.fire': { name: 'FIRE', line: `The FIRE button, Space or gamepad A starts a stored weapon (${PICKUPS.weaponSlots} can wait).` },
    'ctl.pause': { name: 'PAUSE', line: 'P, Esc, the pause button, gamepad Start or the phone\'s Back.' },
    // r7 fix: the F clause only where fullscreen exists (ui reads nameFs / lineFs then, like STRINGS.pause.controlsKeys(fs)) —
    // the artifact shell, iPhone Safari and an installed fullscreen app have no F
    'ctl.mute': { name: 'SOUND', line: 'M mutes everything. Volumes are in Settings.',
                  nameFs: 'SOUND · SCREEN', lineFs: 'M mutes everything; F toggles fullscreen. Volumes are in Settings.' },
    // gates
    'gate.plus': { name: '+N GATE', line: `Adds N soldiers. Each hit adds 1, up to MAX: ${GR.plus.capMult}× its start (${HARD.fill}× to ${Math.max(HARD.soft.chase.fill, HARD.soft.escort.fill)}× on HARD TIGHT; at least ${GR.plus.capMin}).` },
    'gate.max': { name: 'MAX', card: 'EXTRA HITS PAY COINS',
                  line: `A gate at MAX pays ${GR.plus.coinPerHit} coin per extra hit (up to ${GR.plus.maxCoins}) and ${GR.coins.max} coins to pass instead of ${GR.coins.pass}.` },
    // r7 INT: 'keeps climbing', not '+N' — a campaign red lane capped at spawn (WP-B, LEVELS.curve.redCap) shows the capped −N and
    // still flips up to its authored value
    'gate.minus': { name: '−N GATE', line: 'Takes N soldiers (never your last one). Each hit takes 1 off; at 0 it flips blue and keeps climbing as a + gate. A pulsing blue ring means it will flip in time.' },
    'gate.mult': { name: '×N GATE', line: `Multiplies your squad. Hits fill its ring; a full ring adds 1, up to ×${GR.mult.cap}. Starts at ×${GR.mult.base} (×${GR.mult.base + 1} too from level ${GR.mult.base3FromLevel}).` },
    'gate.div': { name: '÷N GATE', line: `Divides your squad, rounded up. Shoot it to cancel it: ${ladderTxt} (no change). ÷3 from level ${GR.generation.patterns.find((p) => p.id === 'minusDiv').divThreeFrom}.` },
    'gate.zero': { name: '×1', card: 'NO CHANGE, NOTHING LOST', line: 'No change, nothing lost — the top of a shot ÷ gate. Take it over a red one.' },
    'gate.item': { name: 'PURPLE GATE', line: 'Gives the special it shows. It cannot be shot: take it, or the gate beside it.' },
    'gate.single': { name: 'SINGLE GATE', line: 'Spans the whole road: no way around it. Shoot a red one down before you reach it.' },   // r7 fix: HINTS.single's verb
    'gate.guards': { name: 'GUARDS', line: `${GR.generation.guards.min}–${GR.generation.guards.max} zombies stand ${WORLD.guardOffset} m in front of the richer gate.` },
    'gate.toll': { name: 'BOSS TOLL', line: 'MAX: a squad above it drops to it; below it, it is free. Compare your count minus MAX with the red number.' },
    // pickups
    'pickup.crate': { name: 'CRATE', line: `Opens after ${PICKUPS.crate.hitsToOpen} hits or a touch and gives its special.` },
    'pickup.coins': { name: 'COIN LINE', line: `${PICKUPS.coinLine.count} coins in a row. A magnet pulls them in from ${numTxt(G.magnet.radius)} m.` },
    coins: { name: 'COIN CRATE', card: `${PICKUPS.crateCoins} COINS`, line: `A crate with ${PICKUPS.crateCoins} coins inside.` },
    'pickup.duplicate': { name: 'DUPLICATES', line: `A second troop or magnet, a weapon when ${PICKUPS.weaponSlots} are stored, and every weapon still stored when the boss dies pay ${PICKUPS.duplicateCoins} coins.` },
    // r8 (P1T): the Horde run's kit items (PICKUPS.eventItems)
    'item.kit': { name: 'REPAIR KIT', card: `+${PICKUPS.eventItems['item.kit'].kits} KIT FOR THE HOLD`,
                  line: `A crate on a Horde level's run: +${PICKUPS.eventItems['item.kit'].kits} repair kit at the barricade.` },
    'item.kit2': { name: 'KITS ×2', card: `+${PICKUPS.eventItems['item.kit2'].kits} KITS FOR THE HOLD`,
                   line: `A purple lane on a Horde level's run: +${PICKUPS.eventItems['item.kit2'].kits} repair kits at the barricade.` },
    // weapons (stored; the FIRE button starts them)
    'weapon.shotgun': { name: 'SHOTGUN', card: `${W.shotgun.duration}${NB}S WIDE BLAST, PUMPS GATES`,
                        line: `${W.shotgun.duration} s. ${W.shotgun.pellets} pellets in a ±${W.shotgun.fanDeg}° fan to ${W.shotgun.range} m; every pellet is a gate hit.` },
    'weapon.minigun': { name: 'MINIGUN', card: `${W.minigun.duration}${NB}S, ${numTxt(W.minigun.rateMult)}× FIRE RATE`,
                        line: `${W.minigun.duration} s. ${numTxt(W.minigun.rateMult)}× fire rate in a tight ±${W.minigun.spreadDeg}° stream after a short spin-up.` },
    'weapon.rocket': { name: 'ROCKETS', card: `${W.rocket.duration}${NB}S, BLASTS WHOLE GROUPS`,
                       line: `${W.rocket.duration} s. A rocket every ${numTxt(W.rocket.every)} s; its ${numTxt(W.rocket.splash)} m blast hits a whole group, and a gate ${W.rocket.gateHits} times.` },
    'weapon.railgun': { name: 'RAILGUN', card: `${W.railgun.duration}${NB}S, BOLTS PIERCE THE ROAD`,
                        line: `${W.railgun.duration} s. A bolt every ${numTxt(W.railgun.every)} s down the whole road pierces every zombie in its ${numTxt(2 * W.railgun.halfWidth)} m path.` },
    'weapon.laser': { name: 'LASER', card: `${W.laser.duration}${NB}S, BEAMS PIERCE EVERY ZOMBIE`,
                      line: `${W.laser.duration} s. One beam per ${W.laser.perBeam} shooters (${W.laser.minBeams}–${W.laser.maxBeams}); each pierces every zombie in its line.` },
    // gear
    'gear.armor': { name: 'ARMOR', card: 'EACH PLATE STOPS A BITE',
                    line: `Plates = your squad, up to ${G.armor.platesCap} (the blue counter). A plate stops a bite or a spit; a brute swing takes one per soldier it would kill (up to ${G.armor.costBrute}). Boss attacks go through.` },
    'gear.magnet': { name: 'MAGNET', card: 'COINS FLY TO YOU ALL LEVEL',
                     line: `Coins fly to you from ${numTxt(G.magnet.radius)} m instead of ${numTxt(G.magnet.baseRadius)} m for the rest of the level.` },
    'gear.chip': { name: 'FIRE-RATE CHIP', card: `+${pctOf(G.chip.rateBonus)}${NB}% FIRE RATE FOR ${G.chip.duration}${NB}S`,
                   line: `+${pctOf(G.chip.rateBonus)} % fire rate for ${G.chip.duration} s (cyan tracers).` },
    'gear.booster': { name: 'DAMAGE BOOST', card: `+${pctOf(G.booster.dmgBonus)}${NB}% DAMAGE FOR ${G.booster.duration}${NB}S`,
                      line: `+${pctOf(G.booster.dmgBonus)} % damage for ${G.booster.duration} s (orange numbers; gate hits stay the same).` },
    // troops
    'troop.sniper': { name: 'SNIPER', card: 'SHOOTS THE TOUGHEST ZOMBIE',
                      line: `Rides a crate on your left flank: every ${numTxt(T.sniper.every)} s a ${T.sniper.dmg}× shot at the toughest zombie in sight. Bosses take half.` },
    'troop.medic': { name: 'MEDIC', card: `+${pctOf(T.medic.pct)}${NB}% SOLDIERS EVERY ${numTxt(T.medic.every)}${NB}S (UP TO +${T.medic.capPerLevel})`,
                     line: `Every ${numTxt(T.medic.every)} s, +${pctOf(T.medic.pct)} % soldiers (at least ${T.medic.min}) while your squad is below the level's par; up to +${T.medic.capPerLevel} per level.` },
    'troop.flamer': { name: 'FLAMETHROWER', card: 'BURNS ZOMBIES AHEAD (NEVER YOU)',
                      line: `Burns a ${T.flamer.coneDeg}° cone ${T.flamer.range} m ahead; burning zombies take +${pctOf(T.flamer.burnBonus)} % bullet damage. The fire never hurts your squad.` },
    'troop.drone': { name: 'DRONE', card: 'AN EXTRA GUN ABOVE YOUR SQUAD',
                     line: `${T.drone.rate} shots a second from above, runners first. It never shoots gates.` },
    'troop.apc': { name: 'APC', card: 'SOAKS BITES, CRUSHES CRAWLERS',   // r7 fix round 2: only crawlers are crushed (troops.js scan)
                   line: `Drives ${numTxt(T.apc.ahead)} m ahead and soaks ${T.apc.poolBase} + ${T.apc.poolPerLevel}×level bites; it crushes the crawlers it touches and explodes when used up.` },
    // zombies
    'zombie.walker': { name: 'WALKER', line: `Walks straight down the road. A touch kills ${Z.walker.bite} soldier; a walker that misses your squad does nothing.` },
    // r7 fix: ZOMBIES.*.speed is absolute ("+4.5 m/s" read as 4.5 faster than a walker)
    'zombie.runner': { name: 'RUNNER', line: `${numTxt(Z.runner.speed)} m/s (a walker: ${numTxt(Z.walker.speed)} m/s), zig-zags and re-aims at you; screeches at ${-Z.runner.screechZ} m. Shoot runners first.` },
    'zombie.crawler': { name: 'CRAWLER', line: `Packs of ${Z.crawler.pack[0]}–${Z.crawler.pack[1]}; under your bullets until ${-Z.crawler.hittableZ} m, then lunges the last ${numTxt(Z.crawler.lunge.dist)} m.` },
    'zombie.brute': { name: 'BRUTE', line: `${numTxt(Z.brute.baseHp / Z.walker.baseHp)}× a walker's HP. A mark on the road warns of his swing; a swing every ${numTxt(bruteSwing.cooldown)} s kills ${bruteKills}. Focus fire.` },
    'zombie.spitter': { name: 'SPITTER', line: `Stops ${-Z.spitter.hold.z} m out and spits every ${numTxt(Z.spitter.spit.every)} s. A green circle marks where it lands — steer out. Kills ${spitKills}.` },
    // bosses
    'boss.hulk': { name: BOSS_ARCH.hulk.name, line: `Slam: ${slamOf(hulk0)}. At ${P2_PCT} % HP he charges down a red stripe; at ${P3_PCT} % he slams every ${numTxt(phaseInterval('hulk', 2))} s.` },
    'boss.spitterQueen': { name: BOSS_ARCH.spitterQueen.name,
                           line: `Spits 3 acid globs every ${numTxt(phaseInterval('spitterQueen', 0))} s — green circles show where. At ${P2_PCT} %: acid rain. At ${P3_PCT} %: crawlers and faster spit.` },
    'boss.juggernaut': { name: BOSS_ARCH.juggernaut.name,
                         line: `Armored. Stomps every ${numTxt(phaseInterval('juggernaut', 0))} s, killing ${killsTxt(BOSS_ARCH.juggernaut.phases[0])} — no dodging it: a stored weapon fired at him ends the fight sooner. At ${P2_PCT} %: lane charges and a thrown car. At ${P3_PCT} %: armor off.` },
    'boss.colossus': { name: BOSS_ARCH.colossus.name,
                       line: `${(BOSS_ARCH.colossus.cycle || []).map((k) => (ATTACK_WORD[k] || k).toLowerCase()).join(' → ').replace(/^./, (c) => c.toUpperCase())}, one every ${numTxt(phaseInterval('colossus', 0))} s. At ${P2_PCT} % a shield goes up — ${BOSS_ARCH.colossus.shieldHits} hits break it. At ${P3_PCT} %: an attack every ${numTxt(phaseInterval('colossus', 2))} s.` },
    'boss.hulkTwins': { name: BOSS_ARCH.hulkTwins.name, line: `Two Hulks at ${pctOf(BOSS_ARCH.hulkTwins.hpSplit)} % HP each, one HP bar; the fight ends when both fall.` },
    'boss.colossusPrime': { name: BOSS_ARCH.colossusPrime.name, line: `A Colossus whose shield takes ${BOSS_ARCH.colossusPrime.shieldHits} hits.` },
    'boss.valve': { name: 'ENRAGE', line: `The clock beside the boss bar counts down: after ${BOSSES.valve.campaign.after} s of fight (${BOSSES.valve.campaign.afterMilestone} s on a finale; slow bosses may wait a bit longer) the boss walks in and eats more soldiers every second. Endless: ${BOSSES.valve.after} s, ${BOSSES.valve.perSec} a second.` },
    'mode.hard': { name: 'HARD', line: `Opens after level ${HARD.unlock}: play a level from ${HARD.from} with up to ${HARD.mods.length} modifiers for more coins and a skull mark; all of them and ★★★ earn a gold IRON skull.` },
    // on screen (HUD)
    'hud.progress': { name: 'ROAD BAR', line: 'The road to the boss (the skull). Each gold diamond is a special ahead — a crate or a purple gate.' },
    'hud.bossbar': { name: 'BOSS BAR', line: `Ticks at ${P2_PCT} % and ${P3_PCT} % mark new phases: the bar turns orange, then pulses red in phase 3.` },
    'hud.stars': { name: 'STARS', line: `★ beat the boss · ★★ ${pctOf(STARS.two)} % of the level's target squad survive · ★★★ ${pctOf(starThree(1))}–${pctOf(STARS.three)} % (it rises to L10). The results name the numbers.` },
    'hud.fire': { name: 'FIRE BUTTON', line: 'Shows the next stored weapon (×2 = two stored); its ring drains while one fires.' },
    'hud.shield': { name: 'BLUE COUNTER', line: 'Armor plates left, beside your squad count.' },
    'hud.pills': { name: 'TIMERS', line: `The running weapon and boosts; they blink in their last ${JUICE.powerup.pillBlinkLast} s.` },
  },
};

// ==== STRINGS ================================================================================
// GDD §14 UI copy; ARCHITECTURE §4.1 (noWebGL2), §9.5 (reloadingGfx), §12 (volatileSave), §15 (noImportMap), §10.
// Plain strings are used as-is; parameterised copy is a template FUNCTION (args in the comment).
// Hints live in HINTS, boss names in BOSSES.archetypes[*].name, upgrade names/formats in UPGRADES.
// Round-3 polish (GDD §14 UI-33 "one spelling"): every visible level label — HUD, title caption, results title, game
// over — is built from this one template ("LEVEL 7"); screen-reader labels (aria.level) stay in sentence case.
const LEVEL_NAME = n => `LEVEL ${n}`;
export const STRINGS = deepFreeze({
  ...textOf('strings'),
  scene: { morning: ['THE SNOW IS BEHIND YOU.', 'THE LAST SHIP LEAVES FROM THE HARBOR.'], skip: 'TAP TO SKIP', aria: 'Skip the scene' },   // 1.9.0 (scenes.js)
  // contract keys (flat)
  noWebGL2: 'This browser cannot run 3D graphics (WebGL 2). Try Chrome or Safari.',
  noImportMap: 'This browser cannot load the game (no import maps).',
  volatileSave: "Progress won't be saved in this browser",
  reloadingGfx: 'Reloading graphics…',
  // screens
  game: 'GATE RUSH',
  boot: { logo: 'GATE RUSH', text: 'Building the apocalypse…',
          // UI-29: one caption per real boot step (ui.setBootCaption(i), called by main): page, textures, models, audio, systems,
          // shaders, and (round 3) the UI first-raster prewarm
          steps: ['Building the apocalypse…', 'Painting the road…', 'Raising the dead…', 'Tuning the sirens…', 'Rallying the squad…', 'Warming up the guns…', 'Polishing the medals…'] },
  title: { play: 'PLAY', shop: 'SHOP', levels: 'LEVELS', endless: 'ENDLESS',
           // "LEVEL 7 · Best ★★★"; round 7 (r7, explain:0): need3 = starNeed(E_boss, 3) names the 3★ goal while the level lacks it —
           // "LEVEL 7 · ★★★ at 176 survivors" (not cleared yet), "LEVEL 7 · Best ★★☆ · ★★★ at 176"
           caption: (level, stars, need3) => LEVEL_NAME(level)
             + (stars > 0 ? ` · Best ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}` : '')
             + (stars < 3 && need3 > 0 ? (stars > 0 ? ` · ★★★ at ${need3}` : ` · ★★★ at ${need3} survivors`) : ''),
           version: v => `v${v}` },
  hud: { level: LEVEL_NAME, endless: 'ENDLESS', shield: n => `${n}`, infinity: '∞', seconds: s => `${s}s` },
  pause: { title: 'PAUSED', resume: 'RESUME', restart: 'RESTART', settings: 'SETTINGS', quit: 'QUIT',
           // round 7 (r7, controls:4 + teaching:8): the one controls line under QUIT (#pause-controls), keys with a fine pointer /
           // no touch (the steerDesktop rule), else touch. fs = fullscreen is available (ui._fsAvailable; F does nothing
           // elsewhere). No-break spaces inside each item, so a wrapped line breaks only between items
           controlsKeys: fs => '← → / A D STEER · SPACE FIRE · ESC / P PAUSE · M MUTE' + (fs ? ' · F FULLSCREEN' : ''),
           controlsTouch: 'DRAG TO STEER · TAP FIRE TO USE A STORED WEAPON',
           // r8 (P8): the same line during a hold, where a drag sweeps the fire lane and REPAIR exists
           controlsKeysHold: fs => '← → / A D SWEEP · R REPAIR · SPACE FIRE · ESC / P PAUSE · M MUTE' + (fs ? ' · F FULLSCREEN' : ''),
           controlsTouchHold: 'DRAG TO SWEEP YOUR FIRE · TAP REPAIR TO PATCH THE WALL · TAP FIRE TO USE A STORED WEAPON' },
  settings: { title: 'SETTINGS', sound: 'Sound', music: 'Music', haptics: 'Haptics', quality: 'Quality',
              qualityOptions: { auto: 'Auto', low: 'Low', med: 'Med', high: 'High' },
              reducedMotion: 'Reduced motion', hcGates: 'High-contrast gates', largeText: 'Large text',
              sensitivity: 'Drag sensitivity', sensitivityOptions: { '0.75': '0.75', '1': '1', '1.3': '1.3' },
              // round 7 (r7, layout:3): the Fullscreen toggle row — SETTINGS opens from the title AND the pause panel, so a
              // run can enter / leave fullscreen (the title icon was the only way; hidden where fullscreen is unavailable)
              fullscreen: 'Fullscreen',
              // round 7 (r7, perf-render:9 item 4): the caption under the Quality row (#quality-note). r7 fix (perf-render:1 B):
              // it says Auto is the fast choice on a slow device — there Auto also lowers the render resolution, which a manual
              // tier never does (21.7 fps on Auto against 9.6 on manual Low on the tester's kind of box)
              qualityNote: 'Auto adapts to your device and is fastest on a slow one. High looks best; switching can pause a few seconds.',
              resetSave: 'RESET SAVE', confirmReset: 'TAP AGAIN TO CONFIRM', back: 'BACK' },
  // Round 7 (r7): every coin amount these templates get is already formatted (util.fmtCoins: "1,130"), so they print it as is
  shop: { title: 'SHOP', buy: 'BUY', max: 'MAX', back: 'BACK',
          available: 'upgrade available',                                          // round-3 FTUE: aria-label suffix of a badged SHOP button
          delta: (name, from, to) => `${name} ${from} → ${to}`,                      // "Fire rate 2.0/s → 2.2/s"
          // ceil((cost − coins) / lastRunIncome); r7 (explain:2): says what the number is ("+1 run" read as a reward)
          estimate: runs => (runs <= 1 ? '~1 run away' : `~${runs} runs away`),
          // r7 (explain:2): the legend under the coin pill while a card shows an estimate (inc = the last won level's payout)
          // r7 fix: names the unit ("Runs away at your last level's pay" read as a verb phrase)
          note: inc => `1 run = your last level's pay (+${inc})`,
          maxed: 'Fully upgraded',                                                   // r7 (explain:2): a maxed card's caption
          // r7 (from balance:9): the price of the rank after the next one, under BUY (upgradeCost(id, rank + 2))
          then: cost => `then ${cost}`,
          rank: (n, max) => `${n}/${max}` },
  // round 7 (r7, explain:3): the skull marks a DISTRICT FINALE (BOSSES.milestones: the 5th level of a district, ×milestoneMult
  // boss HP) — every level has a boss, so "Boss level" contradicted the HUD skull; the legend under the heading says so
  levels: { title: 'LEVELS', endless: 'ENDLESS', locked: 'Locked', finale: 'District finale', back: 'BACK', tile: n => `${n}`,
            legend: 'DISTRICT FINALE · TOUGHER BOSS',
            // 1.9.0: the pages (a, b = a page's first and last level) and the row after the last place
            range: (a, b) => `${a}–${b}`, page: (a, b) => `Levels ${a} to ${b}`, prev: 'Previous levels', next: 'Next levels', more: 'THE ROAD GOES ON' },
  // r7 (flow-coins:6): "Earned +N" — this run's payout, beside a header that shows the wallet; r7 (explain:7): the level bonus
  // splits into its star part (the chip's label is the stars earned, "★★★ +160") and its survivor part; duplicates and
  // refunds count as "Pickups"; r7 (explain:0): the survivors line names the thresholds — goal(k, n) = "★★★ at 176". The
  // survivors line's parts keep no-break spaces inside, so a wrapped line breaks only between them ("Best" / "190" did).
  // r7 fix round 3 (walker): one soldier reads "1 survivor" ("1 survivors" since 1.2.x)
  complete: { title: n => `${LEVEL_NAME(n)} CLEAR`, coins: n => `Earned +${n}`,
              breakdown: { kills: 'Kills', gates: 'Gates', piles: 'Pickups', boss: 'Boss', bonus: 'Bonus', survivors: 'Survivors' },
              breakdownLine: (label, n) => `${label} +${n}`,
              goal: (k, n) => `${'★'.repeat(k)} at ${n}`,
              best: n => `Best ${n}`, survivors: n => `${n} ${n === 1 ? 'survivor' : 'survivors'}`,
              newBest: 'NEW BEST!',                                               // round-3 FTUE: a run that beats the level's earlier best
              next: 'NEXT', replay: 'REPLAY', shop: 'SHOP' },
  // r7 (from balance:10): retryNote under RETRY — a generated level's RETRY after a failure plays a fresh layout (seed
  // 1000 + L + 100·failures, GDD §10); the authored L1 keeps its road, so it shows no note
  gameover: { title: 'SQUAD LOST', level: LEVEL_NAME, info: (pct, kept) => `Reached ${pct} % · ${KEEP_WORD} kept +${kept}`,
              idle: (pct) => `Reached ${pct} % · No input: 0 coins`,   // 1.5.0 (C14): a run with no input keeps nothing
              retry: 'RETRY', shop: 'SHOP', home: 'HOME',   // level: the kicker above the title (round 3)
              retryNote: 'New road each retry' },
  endless: { title: 'RUN OVER', distance: m => `Distance ${m} m`, score: s => `Score ${s}`, best: b => `Best ${b}`, coins: c => `Earned +${c}`,
             newBest: 'NEW BEST!', retry: 'RETRY', home: 'HOME' },
  // round 7 (r7): the name card's label ('DISTRICT FINALE' on BOSSES.milestones, explain:3) and its tagline (teaching:3, the
  // first time per archetype the card holds BOSSES.intro.fightAfter s), the boss bar's phase flash ("PHASE 2" /
  // "PHASE 3" in place of the name; r7 fix: "HULK · PHASE 2" ran into the progress skull; r8 V1F, LOOKS-1: phase 3 read
  // "ENRAGED", the enrage clock's word — that one is the clock's alone now, TYPES_TEXT) and the letterbox count dock
  // during the intro dolly ("144 SOLDIERS", explain:6; r7 fix round 3: "1 SOLDIER" — a weak squad can reach a boss with one)
  boss: { label: 'BOSS', finale: 'DISTRICT FINALE', phase: n => `PHASE ${n}`, squad: n => `${n} ${n === 1 ? 'SOLDIER' : 'SOLDIERS'}`,
          tagline: BOSS_TAGLINES },
  // round 7 (r7, explain:4): the district banner — a big card on a district's first level and every endless rotation
  // ("NEW DISTRICT 2" over the name), a small tag on every other run start, retries included ("NIGHT CITY · 3/5",
  // "NIGHT CITY · FINALE" on the skull level, where the name card also reads DISTRICT FINALE)
  district: { kicker: n => `NEW DISTRICT ${n}`, endless: 'ENDLESS RUN', tag: (name, k, n) => `${name} · ${k}/${n}`, finale: name => `${name} · FINALE` },
  // round 7 (r7, teaching:5): the FIELD GUIDE (#scr-guide; CODEX lists the sections and ids) and the NEW card (#newcard)
  codex: CODEX_STRINGS,
  errors: { loadError: 'Load error', fatal: 'Something broke. Reload to continue.', generic: 'Something went wrong',
            listener: name => `Listener error in ${name}`, reload: 'RELOAD', contextLost: 'Reloading graphics…',
            // round 7 (r7, flow-coins:4): the fatal box when a lost WebGL context never comes back (engine give-up timer)
            gpuGone: 'Graphics stopped working. Your coins and levels are saved — reload to continue.' },
  update: { ready: 'Update — tap to reload', aria: 'Update ready. Reload to update the game' },   // round 5 (ui): the title pill when sw.js has a new build waiting
  aria: { pause: 'Pause', settings: 'Settings', fullscreen: 'Fullscreen', back: 'Back', close: 'Close', star: 'Star', coins: 'Coins', home: 'Home', level: n => `Level ${n}`,
          guide: 'Field guide', guideNew: 'Field guide, new entries', finale: 'District finale' },   // r7 (teaching:5 / explain:3)   // home: the results screens' HOME icon (round 4)
  // round 6: the HUD FIRE button (stored weapons): caption under the icon, the "×2" badge, screen-reader name
  // round 7 (r7): empty / ariaEmpty — the empty slot Space or gamepad A shows with nothing stored (controls:3); key — the
  // SPACE key cap under the button with a fine pointer (controls:4 / teaching:8)
  fire: { label: 'FIRE', badge: n => `×${n}`, aria: name => `Fire ${name}`, ariaBusy: name => `${name} firing`,
          empty: 'EMPTY', ariaEmpty: 'No weapon stored', key: 'SPACE' },
  common: { back: 'BACK', ok: 'OK', coins: 'coins', star: '★', starEmpty: '☆', separator: ' · ', plus: n => `+${n}`, minus: n => `−${n}`, times: n => `x${n}` },
});
