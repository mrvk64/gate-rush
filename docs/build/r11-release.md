# Round 11: release 1.7.0 (BOSS TOLL)

The owner plays at about level 45 with every shop line at rank 10 and found normal mode too easy: a perfect gate reader reached
every boss with far more soldiers than three stars need (1.40-1.44x at the median in the node model). 1.6.0 added HARD for a maxed
player; this release takes the surplus away in normal mode itself, with two toll gate pairs before the boss of every RUN and NIGHT level
from L16, and adds the small items left from round 10. The trade-off gates moved here from 1.6.0 were replaced by this design.

## What changed for the player

| Area | 1.7.0 |
|---|---|
| BOSS TOLL | From L16 every RUN and NIGHT level ends with two toll pairs before the boss: a grey number under a dark MAX tag beside a red `−N` gate. MAX cuts a bigger squad down to its number and costs nothing with fewer; the red gate takes its number off and never turns blue. Every hit makes a lane 1 cheaper: MAX goes up by 1, the red number counts down by 1. The right choice is one subtraction: your count minus MAX against the red number. Toll 1 comes 70 m after the last normal gate, toll 2 60 m later, so these levels are 130 m (about 11 s) longer. A retry can bring a different answer pattern. Not on L1-15, HORDE, CHASE, ESCORT or endless (those play exactly as in 1.6.0). |
| Stars and coins | Three stars on L16+ RUN / NIGHT now take near-perfect play (owner decision D1); good play mostly earns 2. Stars already earned are kept. A player still buying shop ranks reaches each expected shop step at most one level later on L16-35. |
| Boss on toll levels | The toll lands a typical player under the boss curve on purpose, so the boss no longer punishes that twice: its under-curve HP floor and its extra enrage seconds count from 0.9 of the expected squad instead of 1.0. Nothing else in the boss changes; HARD gets the same rule. |
| Lesson and Field Guide | The first toll a player sees holds a BOSS TOLL hint with the lesson slow-mo (a save already past L16 meets it at its next toll). New Field Guide rows: BOSS TOLL (from L16) and HARD (from L30). |
| Feel | A MAX pass that cuts the squad sounds and looks like a loss (full pass-down sound, red vignette, "-n"); a free MAX pass is quiet. Taking either toll lane never costs the no-red-loss score bonus. A 4-digit MAX uses the whole panel width. |
| Escort | The results line "Delivered 12 of 14 — lost 2" never starts a line with a number and shrinks to one line on portrait phones. |
| HARD | No toll change under HARD (owner decision D4; no modifier touches a toll lane). With all four modifiers a perfect reader clears more often than in 1.6.0 and the gold IRON skull is rarer (see below). |

## How it was built

One design round (three designs, each with an independent check; design C won as its checker fixed it, "variant F"), then
PLAN-1.7.0 and the main session's amendments M1-M16. Each package had one build and one independent check before a squash merge
onto `r11-170`, in this order: P2 the toll in the engine and its look (dd06b55), P1a the generator and its node model gate
(ea575cd), P3 small items (e37e4b7), P1bc engine calibration and balance (ab4b0b3) and P4a the boss relief and the integration
measurements (d08df24). P4b wrote these notes and the preview's build scripts. The package notes are under `docs/build/r11/`
(README.txt indexes them). Commit ids and branch names here (r11-170, r11/P1, r11/P1b, r11/P2, r11/P3, r11/P4) are the local build
branches; only the squashed release commit is published.

- **Feel check first (M1, M10).** After P2 and P1a, a preview built from the uncalibrated, model-sized generator (ea575cd) went to
  the owner on a save at L45 with every line at rank 10. The owner played it and replied "go" on 2026-12-14 with no comments, so
  the toll ships as designed, and the costly engine calibration ran only after that.
- **Calibration (P1bc).** The engine's perfect reader is now modelled by "A's refit" (full intake window, wave bites x1.7), chosen
  because its parts match the engine; the perfect reader lands in the target band [1.00, 1.18] x need3 on 56 of 64 calibration runs
  (49 before).
- **Boss relief (M11).** The P1bc check found one major: a typical bot (human17) cleared L55 and L60N 4 of 16 times each against
  1.6.0's 12, because the toll lands it under the boss curve on purpose and the boss then punished it again. No generator lever
  met the bar, so the planner chose a relief in the boss (r = 0.9, one data constant); P4a built and measured it.
- **Release candidate (M14-M16).** Before the owner's phone preview the main session measured HARD for a typical player (the decision
  below), made hardfront46 the smoke cell that shows both tolls under HARD, gave the validator's one-run T2c error a floor of 40 toll
  scripts (a one-seed run has 20), marked the new HARD Field Guide row NEW when the HARD UNLOCKED card shows, and set the version. The
  preview was built from that candidate, so the owner plays the code that ships. An independent check of the candidate passed with no
  blocker or major: the digest is identical to digest-170.json; an installed 1.6.0 moves to 1.7.0 by the update pill or on the next
  launch with a byte-equal save and no mix of old and new modules, and then starts offline; the first-toll lesson and both new
  Field Guide rows work with real touches.
- **The build machine's folder move (M9).** Windows Storage Sense emptied E:\Temp on 2026-11-25, where the harness, the evidence and
  the worktrees lived. The harness was rebuilt from its git objects, everything durable moved to E:/ClaudeWork/gate-rush (the old
  E:/Temp paths in the package notes are links to it) and the game repo was not touched. P1a's gate table was lost; its numbers
  survive in docs/build/r11/P1a-TOLL-GENERATOR.txt and the check reports.

**Owner decisions (2026-11-18):** build the BOSS TOLL with a feel check first: yes. D1 (three stars on L16+ RUN / NIGHT need
near-perfect play): yes. D3 (+130 m on those levels): yes. D2 (the byte raise to 3,240,000 / 1,010,000, only after the cut order):
yes, and not used. Defaults for D4 (no toll change under HARD), D5 (tolls past L60 only as far as proven; they were, so every RUN /
NIGHT level from L16 has them), D6 (the early-chase fix stays out of 1.7) and D7 (a phone preview before release).

**HARD (main session, 2026-12-14): shipped as built (M14).** On L30 / L45N / L46 / L60N x 16 seeds with all four modifiers a perfect
reader clears 43 / 64 (67 %; 1.6.0: 31 / 64), just over the 40-65 % band, and a typical player (human17) none of 64 on either release
(it mostly loses on the road, before the boss). Taking the boss relief off under HARD would bring the perfect reader to 35 / 64, but
it was not done: with one modifier a typical player clears 173 of 256 runs as built, 161 in 1.6.0 and only 107 without the relief, and
HARD would change the boss without saying so. As built, HARD is normal mode plus exactly the modifiers the sheet prints. If the owner
finds all four too easy, the measured lever is THICK (data.js HARD.hp and hpRamp; the sheet prints the new percentage by itself): 5
points more zombie health on every level gives the perfect reader 38 / 64, 10 points 30 / 64 (with THICK alone a typical player clears
38 / 64 at 5 points, 42 as built). FUSE is no lever: at 4, 5 and 6 s instead of 3 the perfect reader clears 42, 41 and 40 of 64.

## Measured

- **Only RUN / NIGHT L16+ changed.** The level digest (384 rows, `docs/build/r11/digest-170.json`) equals 1.6.0's on all 252 rows
  outside RUN / NIGHT L16+ (L1-15, HORDE, CHASE, ESCORT, endless runs and chunks). Script identity with 1.6.0 on 12 seeds: L1-15
  (every type), CHASE, ESCORT, HORDE to L150 and endless are identical.
- **Toll sizing in the node model** (validate-levels, L1-120 x 3 seeds, 162 toll scripts): the perfect reader lands in [1.00, 1.18]
  x need3 on 100 % (median 1.068); always-MAX stays under its ceiling on 100 %; always-minus reaches the 3-star line on 19 %, the
  side habits on 26 / 24 / 23 %; the right lane wins by at least 10 % on every toll (median 14 %); MAX prints 280-1,460, the minus
  140-520; 0 dead tolls, 0 errors (358 scripts of all types). L250-300: 0 errors, 100 % in band (median 1.053).
- **Engine, rank 10, the 64 balance runs (L20 at the expected shop, L30, L40, L45N, L46, L50, L55, L60N x 8 seeds):**
  - perfect reader (reader17): 64 / 64 clears, 3 stars 61 / 64, row medians 1.057-1.133 x need3, 1 run over 1.25;
  - always MAX (face17): 64 / 64 clears, 3 stars 4 / 64 (6.3 %); the reader without dodging: 57 / 64 clears, no 3 stars;
  - always minus: 63 / 64 clears, 3 stars 11 / 64; holding one side: 55 / 64, 6 / 64;
  - hands-off (idle, idle-left, idle-right, passive, 6-try retry streaks, L16 / L20 / L30 / L45 / L60, both shops): 0 / 480, assist 0.
- **A typical player (human17) against 1.6.0, paired seeds:** L50 + L55 + L58N + L60N 50 / 64 against 48 / 64 (16 seeds each), and
  27 / 32 against 26 / 32 on the checker's fresh seeds; L30, L45N and L46 8 / 8 each (1.6.0: 8, 7, 8). Its 3 stars fall (0 / 56
  against 19 / 56 on fresh seeds), as D1 intends. The digest's typical steerer at the expected shop clears 58 of 66 RUN / NIGHT
  L16-60 rows (1.6.0: 61).
- **The same player on 16 seeds of L30 / L45N / L46 / L60N:** 61 / 64 clears against 1.6.0's 59 / 64; without the boss relief 47 / 64.
- **HARD, rank 10, the same 64 runs.** All four modifiers: a perfect reader clears 43 / 64 (1.6.0: 31 / 64), a typical player 0 / 64 on
  both; careless and idle bots 0 / 32, hands-off 0 / 108. IRON (3 stars on those clears) is about 1 in 10 (5 of 43; 1.6.0 about half).
  One modifier, a typical player, 64 runs each (1.6.0 in brackets): GLASS 42 (43), TIGHT 29 (23), THICK 42 (37), FUSE 60 (58). TIGHT
  alone costs a perfect reader 2.2 % of the squad at L45N (1.6.0: 21.4 %): the MAX cap absorbs most of it.
- **Readability** at the decision line: MAX digits 22.0 px, the MAX tag 20.0 px and the minus 19.6 px at 360x640 (floor 18), 28.2 /
  25.8 / 25.1 px at 412x915; a 4-digit MAX 18.8 px at 360x640. Colour-blind simulations keep the red and the grey lane apart.
- **Speed and tiers.** Level generation at 4x CPU throttle takes 0.46x (L45) and 0.53x (L60) of 1.6.0's time; a level load on a
  cache miss L45 313 ms against 1,121 ms, L60 679 ms against 663 ms. Worst frame 7.2 ms after the first MAX lane. High, Low and
  software GL play identical rows; the software-GL toll cell runs at 32.9 fps.
- **Old saves.** Save format v2, js/save.js unchanged from 1.6.0; tools/check-save.js every case PASS. A 1.6.0 owner save
  (L1-44 cleared, every rank 10) loads in 1.7.0 with nothing earned or bought changed.
- js/ 3,212,538 B raw / 1,004,785 B gzip (caps 3,220,000 / 1,005,000 unchanged; the allowed raise was not needed). Static tools
  and smoke --scenario all CLEAN, and the matrix cells too: hardfront46 on all four tiers, toll16 on High and Low, toll46 on High and
  software GL, hard45 on High and Medium.

## Known issues

For 1.7.1:
- **HARD with all four modifiers** is a little easier than in 1.6.0 for a perfect reader (43 / 64 against a 40-65 % band) and IRON is
  rarer (about 1 in 10 clears). The measured lever is THICK (above); TIGHT, which the toll now mostly absorbs, is the other one to look
  at.
- **Late dead tolls.** About 2 % of L121-300 levels can ship a toll the generator could not size: a free MAX printing 9,4xx-9,9xx.
  None on L16-120. Harmless (nobody 3-stars those lean roads on either build), and validate-levels reports it as an error.
- **Past L60 a position habit works better.** "MAX first, then the minus" reaches the 3-star line on about 50-55 % of levels past
  L60 (55 % on L61-120, 48 % on L250-300); the position guard covers L16-60 (47 % on L1-120).
- **Calibration past L60 is thin.** The perfect reader lands in band on L80 6 / 8 and L100 2 / 4.
- **A typical player past L60** (human17, 8 seeds, against 1.6.0): L70 4 / 8 against 5 / 8 (it keeps the fewest survivors there,
  median 0.42 against 0.67 x need3), L80 8 / 8 against 5 / 8, L90N 6 / 8 against 5 / 8, L100 6 / 8 against 3 / 8; no 3 stars on any of
  the four (1.6.0: one, on L90N).
- **4-digit MAX** (from about L51, common past L60) spans the whole panel: the outer digits sit a little past the dark backing
  plate and over the ring gauge once shot. They read cleanly from the armed line on; at first sight (68 m away, with
  the slow-mo) they are only about 9 px high and the outer digits are pale. The owner looks at it on the phone.
- **Escort results line** takes two lines ("Delivered 12 of 14 —" / "lost 2", never a lone number) if the web font fails to load.
- Carried from 1.6.0's 1.6.1 list: early chases at rank 10 (L12 / 22 / 27; owner default D6 kept the fix out of 1.7), no "HARD n ·
  IRON k" counter on LEVELS, the HARD sheet's chip copy in index.html repeats data.js values (change both together), the chase
  3-star fractions at L57 / L62 are per-level values, and software GL plays L30 seed 1030 one bite apart from hardware.

For a later round (design work): FUSE alone, HORDE hold cost and the Hulk Twins against a sweeper (docs/build/r10-release.md).

## What the owner should check on the phone

- **Update.** Open the installed app: the "Update — tap to reload" pill shows, or the next launch updates. The title then reads **v1.7.0**.
- **The first toll.** Play your next RUN or NIGHT level. After the last normal gate a grey
  "MAX" pair and a red gate come up, with the BOSS TOLL hint and the slow-mo the first time. Both numbers read in time, at night
  too, and every hit makes the lane you shoot 1 cheaper (MAX up, the red number down).
- **The rule.** Your count minus MAX against the red number: take the smaller loss. A MAX that cuts the squad sounds like a loss and
  shows "-n"; a MAX above your count costs nothing and is quiet. Then toll 2, then the boss at the road's end.
- **Stars.** A careful read of both tolls still earns 3 stars; taking MAX every time usually earns 2. A retry can swap which lane
  is right.
- **4 digits.** From about L51 a MAX can print 4 digits (L56's first try: "-270 | MAX 1120"); the digits fill the panel and should
  read cleanly.
- **Field Guide.** After the first toll the "?" badge marks the new BOSS TOLL row; there is also a HARD row (marked NEW only for a
  player who unlocks HARD on 1.7.0).
- **HARD.** PLAY HARD on a toll level: the tolls are the same. With all four modifiers the bots clear more often than in 1.6.0; say
  if it now feels too easy.
- **Escort.** On the next escort clear (L48) the results line "Delivered n of m — lost k" sits on one line.
