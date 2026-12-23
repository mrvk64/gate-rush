# Round 13: release 1.7.2 (the whole army)

The owner's report was "the soldiers are missing". It was true: the rules use up to 300 places in the formation, but High drew 200
soldiers, Medium 120 and Low 60. Now there is a soldier on every place, on every quality setting. Levels, balance, economy and save are
as in 1.7.1.

## What changed for the player

| Area | 1.7.2 |
|---|---|
| The army | Every place of the formation has a soldier, up to 300, on High, Medium and Low. Larger squads keep counting, as before. |
| Gates | After a big + or × the squad grows as one block. Before, a ring of empty road opened around the old soldiers. |
| Bad gates | After a big − or ÷ the block melts from its rim within 0.8 s. Before, the leaving soldiers dropped behind and the others walked through them. |
| Slow phones | Only on Auto, and only when a phone is too slow even on Low with 300 soldiers or more: it tries 160 soldiers, then 60. If that does not make it at least 10 % faster, everybody is back after 2 seconds. If it does, everybody is back once the phone keeps up. A quality picked in SETTINGS always shows everybody. |

## How it was built

- **A second, light soldier** stands where nobody stood. He is the same soldier without the faces that no camera of the game sees: 188
  triangles instead of 384, same colours, same movements, same glows. Side by side, walking, the two differ in 0.8 % of the outline.
- **The detailed soldiers stand nearest the camera**, as many as before (200, 120, 60). The camera and the big number still go by that
  figure, so neither has moved.
- **A place decides the model.** A soldier who moves up into a place of the other kind changes on the spot and keeps his step, colour and
  flash. A few soldiers more or less change a few models at most.
- **400 bodies instead of 300**, so soldiers who are falling no longer take the place of standing ones. When more than about 100 fall at
  once, the rest go without a body, as hidden soldiers always did.

**Decisions to know about:**
- **The light soldiers cast shadows too.** The plan had them without, to save a draw. The pictures showed a bright road beside the front
  rows, so they got them. Cost: one draw in the shadow pass (14 at most in the test plays, 20 allowed).
- **The two gate changes in the table also show on High.** They were not in the plan. With a full block both old effects became obvious.
- **A computer without a working graphics chip keeps its 60 soldiers.** There every pixel is drawn by the processor.
- **Fewer soldiers only where that helps.** Some phones draw web pages at 30 frames a second on purpose, to save power (iPhones in Low
  Power Mode, for example). Auto takes that for slowness. Unchecked, it would cut such an army to 60 for the rest of the session, and
  nothing would get faster. So each step is checked, and the drop from Medium to Low as well: a phone that is not faster on Low than it
  was on Medium keeps all its soldiers from the start.

## Measured

On the build PC, 1.7.1 → 1.7.2, L56 with 1,042 soldiers (300 places filled), processor slowed 4 times, the mean of four runs each.
Nothing was measured on a phone.

| | Low | Medium | High |
|---|---|---|---|
| Soldiers drawn | 60 → 300 | 120 → 300 | 200 → 300 |
| Squad work per frame (limit: +0.35 ms) | 0.14 → 0.20 ms | 0.18 → 0.15 ms | 0.22 → 0.14 ms |
| All game code per frame (budget: 7.5 ms) | 5.6 → 5.7 ms | 7.0 → 7.3 ms | 7.4 → **7.7 ms** |
| Draws, main / shadow / post | 26/0/0 → 27/0/0 | 27/9/10 → 28/10/10 | 27/9/14 → 28/10/14 |
| Triangles | 86,000 → 131,000 | 197,000 → 265,000 | 259,000 → 297,000 |

The squad's own work fell on Medium and High because a standing soldier no longer costs any sine or cosine. The frame as a whole takes
0.1 to 0.3 ms longer, most likely for drawing the second model. **On High that is 0.2 ms over the budget in this test**; single runs
differ by up to 1.6 ms, and an earlier session gave 7.1 → 7.3 ms. The new bosses have to find their time elsewhere.

- **Stutters, processor slowed 4 times.** The target was no frame over 40 ms on a big gate, a slam or a change of quality. Neither
  version reaches it at that slowdown:
  - Gates and slams: 6 of 108 had a longer frame (1.7.1: 5 of 108), the longest 75 ms (1.7.1: 50 ms). The army does not look like the
    cause: in a second test with 42 ÷8 gates and 28 slams per version the longest frame was 30 ms in either. The squad's own work on a
    ÷8 was at most 3 ms, and the only longer frame (39 ms) came while nothing happened.
  - A change of quality: 14 of 30 had a longer frame (1.7.1: 17 of 30), the longest 58 ms (1.7.1: 92 ms).
  - Plain running in the table's test: 3 longer frames in 1.7.2, 2 in 1.7.1, with less than 1 ms of squad work.
- **At full speed, fresh browser profile** (L30 and L46, 38 s each): no frame over 30 ms.
- **A phone limited to 30 frames a second** (the real game, its frames handed out every 33 ms) goes to Medium after 6 s and to Low after
  21 s, as in 1.7.1, and shows all 300 soldiers all the time. If the game starts on Low, it tries 160 soldiers once, for 2 s.
- **Simulated slow phones,** 200 sessions of six levels for each kind. Where the soldiers are not the reason, it stays at that one try
  (0.5 % of the play time). Where 300 soldiers cost 14 ms a frame, the step works: 20 ms a frame instead of 30. On a much slower phone
  with the same soldiers it helps less, 32 ms instead of 39: in 72 of the 200 sessions the check saw no gain and brought everybody back.
- **Quality steps as before.** 18 made-up series of frame times lead to the same changes of quality at the same moments as in 1.7.1.
- **Nothing changed in play.** All 384 rows of the level digest are the same as in 1.7.1, so `docs/build/r11/digest-170.json` stays the
  reference. A smaller set is also the same on Low. validate-levels prints what it printed for 1.7.1, run times apart.
- **Bookkeeping:** 43,000 random events (losses, gates, formations, quality changes, restarts) without a fault.
- **Shipped size:** js/ 1,935,413 → 1,941,308 B raw, 559,551 → 561,384 B gzip.
- Short plays of the shipped `dist/` with 300 soldiers (standard, HORDE, night, chase, escort, the menus, software graphics): CLEAN, at
  most 46 / 14 / 14 draws. Squad lost, retry, quality changes in a run and a lost graphics context: as they should be.

## Known issues

- **Small screens on Low:** the camera steps back less than on High, as before. With 300 soldiers on a 360 × 640 phone or in landscape,
  the last few rows are below the lower edge. On High, and on a 412 × 915 phone on Low, the whole block is in the picture.
- **The digest file needs one uninterrupted session.** Played in slices of ten levels, 26 HORDE rows of the steering bot differ from it,
  in 1.7.1 as well. Compare two builds that were played the same way.
- **A phone limited to 30 frames a second still ends up on Low,** as in 1.7.1, even when it has time to spare. The army is complete there,
  but shadows and glow are off. To change that, the rules for the quality steps would have to change.
- **A weak phone that stutters several times in every level, for other reasons,** can still show fewer soldiers for part of a session: when a
  slow spell ends by itself during the 2-second check, the step looks like a success. In a simulation with three spells per level that was
  41 % of the play time (1.7.1 always shows 60 on such a phone). A shorter wait before the soldiers come back hardly changes it (34 %).
- **The slow-phone step and the 30-frame limit are only tested with made-up frame times,** not on a phone.
- **Not tested:** a real phone, Safari and Firefox.

Everything else on 1.7.1's list (docs/build/r12-release.md) is unchanged.

## What the owner should check on the phone

- **Update.** Tap "Update — tap to reload" or start the game again. The title reads **v1.7.2**; level, coins and ranks are as before.
- **A big squad.** Pass gates until the number is over 300: the block should be full, without a hole, and stay full after a hit.
- **Smoothness with a big squad,** above all in a HORDE level (L9, L13) and against a boss. If it is less smooth than 1.7.1, say which
  quality SETTINGS shows.
- **A big + and a big ÷.** Does the squad grow and shrink the way you like?
