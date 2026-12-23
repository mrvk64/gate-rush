# Round 13: releases 1.7.2 (the whole army) and 1.8.0 (the bosses)

Two releases came out of this round. 1.7.2 stands first, 1.8.0 after it.

# Release 1.7.2: the whole army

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

# Release 1.8.0: the bosses

The owner's wish was "zombies but cartoonish with the green goo". Until 1.7.2 the bosses were put together from boxes, balls and
cylinders, and all six arrived, lost their armor and died in the same way. Now they are six giant mutated zombies, each with an entrance,
a rage and a death of his own. The ordinary zombies got new bodies too, and what splashes is green goo. Levels, balance, economy and save
are as in 1.7.2.

## What changed for the player

| Area | 1.8.0 |
|---|---|
| Six new bosses | The Hulk wears the car that hit him, the Spitter Queen a ball gown full of eggs, the Juggernaut a boiler, the Colossus the building that fell on him. The Hulk Twins are a ball and a beanpole in overalls. Colossus Prime is the king of the dead, full of crystals and violet light. |
| Entrance | The camera goes close, and each boss arrives in his own way: the Queen on a strand of slime, the Colossus out of the road, the Juggernaut much too fast. It takes 2.4 s, as before. |
| Armor and rage | At 60 % the armor tears off with sparks and goo (the Juggernaut's at 25 %). From 25 % on each boss rages in his own way until he dies: the Queen floats, the tall twin whirls a car axle over his head, crystals rise out of Prime. |
| Death | Each boss dies in his own way and bursts into goo. What is left of him, mostly his head, lands beside your number, looks at you and goes out. The results come after 3 s, as before. |
| His blows | He winds up and strikes on the moment the attack counts. Acid comes out of his mouth as balls of slime. The car the Juggernaut throws is a police car: he lifts it with both hands, and it lands on its wheels, is squashed and bounces off the road. |
| Green goo | Zombies and bosses are full of it. Puddles on the road are dark, so nobody takes them for acid, which is bright. A soldier who dies leaves a puff of dust and his helmet. |
| Flying soldiers | A boss's blow or a Brute's swing throws the soldiers it kills through the air, 12 at most. When a boss kills four or more at once, one of them can fly past the camera. |
| Zombies | All five have new bodies, faces and clothes, alone and in a horde. A hit lights them up in their own colours; they no longer turn white. |
| Light | A boss stands out from the background by day and by night, on Low as well, and keeps his colours under fire. His damage numbers stand beside his shoulders. |
| FIELD GUIDE | Every zombie and every boss shows his own face. |
| HORDE on a computer | When the boss comes, the camera steps back a little. Only his name and health bar stay in the middle, at the very top; the progress bar, the number LEFT and the timers glide into the corner beside the pause button. Until 1.7.2 they stood on his face. |
| Music in ENDLESS | About 2.4 s after a mini-boss dies the music comes back softly. Until 1.7.2 it stayed away until the next one. |
| Sounds | Ten new ones: goo, breaking armor, landings, flying soldiers and the bosses' own noises. |
| Smaller fixes | Red loss numbers within half a second add up, never lie on each other and stay in the picture. In ESCORT levels the squad's number no longer slides out of the picture beside the truck. A spitter's acid is a round ball; it was a flat hexagon. A pause holds back sounds that are still to come, and a pause right after a boss's death no longer brings the loud music back. After a fight lost to an enraged boss the next one no longer holds his mouth open. STAGGER! stands under a boss's core, no longer on his mouth. In a wide HORDE window the cut-off tip of a building's shadow no longer lies on the ground as a black triangle; it fades out. |

## How it was built

- **In two steps.** First came the bodies, the goo, the new zombies, the light and one common set of acts. The owner saw a preview of that on
  2026-12-22: "bosses look fantastic. love it." Then the five bosses after the Hulk got acts of their own, the old bosses went out and the
  FIELD GUIDE got its faces.
- **Sculpted by the game itself.** `js/bosskit.js` is a small modelling kit. A body is described as balls, cones and boxes that melt into
  each other; the kit lays one skin around them, paints it and sets horns, teeth and straps on it. The seven bodies stand in
  `js/bossforms.js` and five `js/form_*.js`: 15,600 to 26,200 triangles each, on Low 9,800 to 16,000. No model file is loaded.
- **Built while you play.** One body is 70 to 260 ms of work on the build PC, far too much for one frame. So the next boss is built in
  small steps, in the menus' idle time and with about 1.6 ms per frame of the running level.
- **Acts are tables.** An entrance, the lost armor, a rage, a death: each is a list of movements on a clock, with marks that call the
  effects and sounds at their moment (`js/bossacts.js`). The rules start an act and never ask what it shows. Where one act or blow ends and
  the next begins, the old pose fades into the new one within a quarter of a second.
- **Effects use the pools that were there.** Goo and helmets fly in the two particle pools, puddles and cracks are drawn with the attack
  marks, lightning with the snipers' red lines. A flying soldier is the fallen soldier the game drew anyway, on another path.
- **One table for the zombies' bodies,** used for single zombies, for the horde and for the faces in the FIELD GUIDE.
- **The old bosses are out,** with their builder, their poses and their camera ride. Comments in shader source and spare blanks no longer
  ship either.
- 40 modules instead of 31; service worker v15.

**Decisions to know about:**
- **Only picture and sound.** The acts fit into the times the rules already had. Nothing a boss shows decides anything.
- **No entrance in a HORDE level and in ENDLESS.** There the game does not stop for a boss, so he walks in. Armor, rage and death he plays
  there as well.
- **Weaker flashes.** The white flash of a new phase is a third as strong as before, the one of his burst 0.4 times, so one sees what
  flies. The glow of the whole picture is turned down while a boss is there.
- **Six small pictures.** The bosses' faces in the FIELD GUIDE are cut out of the running game: 23,270 B together, the first pictures the
  game loads besides its app icons. A boss who gets a new head needs a new picture.
- **Nobody goes missing.** If a body cannot be built, the game tries it more coarsely. If that fails too, the ordinary Brute comes, 7 m
  tall, with the boss's name, health and attacks, so every level can still be finished.
- **With reduced motion** the camera stays with the squad, no goo lands on the lens, and no soldier and no piece of armor flies past the
  camera. The Hulk, the Queen and the tall twin arrive nearer or lower, because the health bar would hide their faces.
- **HORDE in a wide window.** The camera steps back in every landscape picture. The bars move only where there is room: in windows at least
  850 px wide and 501 px high whose sides are at least 6:5.

## Measured

All on the build PC, in Chrome or in node. Nothing was measured on a phone.

**Against 1.7.2.** The middle column is a full check halfway, when all six bosses had their new bodies but still shared most of their acts.
Processor slowed 4 times, one run each; single differences under about 1 ms mean little.

| | 1.7.2 | halfway | 1.8.0 |
|---|---|---|---|
| Level digest, 384 rows, High and Low | the reference | the same | the same |
| Game code per frame, median / 95 % (budget 7.5 ms): the fight on L1, High | 6.1 / 11.1 ms | 6.3 / 10.9 ms | no sure difference from 1.7.2 (−4 to +10 %) |
| The fight on L16, Medium | 7.4 / 12.4 ms | 7.0 / 14.3 ms | median 14 % over 1.7.2 (6 to 23 %), 95 % value the same |
| The fight on L16, Low | 5.3 / 9.2 ms | 5.9 / 10.5 ms | not settled |
| HORDE on L4, High | 8.0 / 15.5 ms | 8.5 / 15.2 ms | no sure difference from 1.7.2 (−14 to +10 %) |
| Most draws in a fight on High, main pass (limit 50) | 37 | 36 | 36 |
| Shader programs compiled between PLAY and the results | 0 | 0 | 0 |
| js/ shipped, gzip (limit 600,000 B) | 561,384 B | 590,085 B | 593,996 B |
| js/ shipped, raw (limit 2,100,000 B) | 1,941,308 B | 1,856,338 B | 1,848,904 B |

**The frame times of the finished build** are only comparisons, because the PC was busy with other work that night (33 to 100 %). Both
versions stood in the same fight in one browser and took turns every 12 frames; the ranges hold 90 % of the possible outcomes. The Hulk
Twins on Medium cost more, a third of it for posing two bodies. Reckoned from the 7.4 ms of a quieter day that makes 7.8 to 9.1 ms, so they
are probably over the budget of 7.5 ms. That is accepted: the slowest frames are as before, none in that fight was over 40 ms, and a picture
has 16.7 ms.

js/ has about 6 KB left under its gzip limit. What the lines below say about the bosses' own acts was measured before the last small fixes.

- **Nothing changed in play.** The finished build plays all 384 rows like 1.7.2, on High and on Low. Before that the 384 rows were compared
  halfway and once more after the fixes that followed. With all six bosses' own acts
  a smaller set (32 runs on High, 32 on Low) gave the same rows as halfway, and as 1.7.1 did. 48 more runs on levels 5, 15, 24, 25, 28 and
  30, ENDLESS on Low up to 4,800 m with two seeds and two bots, and the coins of L10 and L15 were the same as in 1.7.2. Each of the six
  packages of fixes after that repeated the 32 runs on High, the Colossus' one also 24 runs on levels 15, 38, 45, 64, 74 and 98: the same
  each time. The files that make levels, gates, pickups and weapons and the one that keeps the save are 1.7.2's byte for byte, but for one
  line in the escorts' that nobody used. In `js/data.js` every table was compared with 1.7.2: what differs is look, sound or effect, or was
  read by nobody.
- **Awkward moments** (halfway): pause, restart, quit, a turned phone, a hidden tab, a lost graphics context, a changed quality, deaths at
  the worst moment. No error, nothing left hanging, results on time; the 39 cases that were also played on 1.7.2 ended the same. 23,309
  random events broke none of the checked rules. With the bosses' own acts these moments were played again on High, and more of them: reduced
  motion switched, the twins dying in ten orders, the squad lost at ten moments, the next level begun as he bursts, and 186 random chains of
  two to five such moments on ten boss levels. No error, and the results came 3.0 s after the last hit. One thing stayed behind: after a
  fight lost to an enraged boss the next one held his mouth open. That is mended.
- **The update** from 1.7.2 (halfway) left a save with level 56 unchanged to the byte, and the game started offline afterwards. With all
  bosses joined 17 of 17 checks passed: the update button came after 1.6 s, the save was byte-equal again, only the new version's files
  stayed, and the game ran offline after a first visit and after the update, the six new faces included. The finished
  build passed the same 17 checks.
- **Draws with the bosses' own acts** (412 × 915), the most in any act: on High 37 in the main pass, 14 for shadows and 14 for the glow
  (1.7.2: 38, 14 and 14), on Medium 37, 12 and 10, on Low 35 and no others. Prime's lightning is one of them while it is in the air. The
  picture has 16 to 26 % more triangles than in 1.7.2, at most 418,000 on High, 359,000 on Medium and 167,000 on Low.
- **Shader programs:** 60 on High and Medium, 44 on Low; the bosses' own acts add none. By day none is compiled after PLAY. A night level
  compiles 11 or 12 more, all but one as it starts (1.7.2: 12). A HORDE level prepares 8 for the crowd in the first second after PLAY, as
  before.
- **What the acts cost.** Processor slowed 4 times, High, 1.7.2 and the new build in turn; game code per frame, the medians of L1, L5, L10,
  L15, L16 and L20: entrances 5.8 to 10.2 ms in 1.7.2, 6.1 to 10.9 ms now; rages 6.0 to 9.2, now 6.7 to 9.5; deaths 5.3 to 9.8, now 5.8 to
  9.8. The Hulk Twins are the heaviest in both. On Low the median over all their acts rose from 6.2 to 7.8 ms. The PC was 20 to 45 % busy, so
  only the differences count.
- **Long frames,** processor slowed 4 times. In 19 fights of the new build no frame of an act had more than 36 ms of game code (1.7.2: two
  frames, 118 and 111 ms). In real time, on L5, L17 and L60, one or two frames of 42 to 91 ms came as he arrived (once ten of up to 58 ms on
  L60, which did not come back in a second run) and none in rage or death; in 1.7.2 up to 267 ms.
- **A HORDE level's boss comes without a freeze** (finished build, L4 and L32, 1280 × 800, High, every frame from 2 s before to 5 s after his
  arrival). At full speed the longest frame took 17 ms; in 1.7.2 one took 42 and one 58 ms. Slowed 4 times on the busy PC the longest took
  192 ms, in 1.7.2 317 ms.
- **The graphics card** (a desktop card) needs at most 1.1 times the heaviest moment of a fight in 1.7.2 for any act of the Queen, the
  Juggernaut, the Twins and Prime. The Hulk, the Colossus, night levels and Medium were not measured.
- **Ready in time** (halfway): with the processor slowed 4 times and PLAY tapped at once, the boss was built 3.8 to 6.2 s into the run.
  Computed for a phone twice as slow: after 22 s. The first boss arrives after about 50 s. With all bosses joined, on L16 from an empty
  browser profile, both twins were ready 6 s into the run, and from then until the results opened no frame took more than 40 ms.
- **Memory** (halfway): nine fights in a row left nothing behind. With all bosses built in one session the game holds about 9 MB more than
  1.7.2. Per frame it uses up 31 to 36 KB on L16 (1.7.2: 28 to 35 KB). In 21 fights in a row with the bosses' own acts nothing was left
  behind either; from the 12th to the 21st the memory in use grew by 0.5 MB.
- **Start:** on a first visit over a simulated fast 4G line, processor slowed 4 times, PLAY could be tapped after 10.8 s on average (9.9 to
  11.3 s, five visits); in 1.7.2 after 10.7 s (9.9 to 11.8 s, four). The next start took 3.6 and 4.1 s, in 1.7.2 3.8 and 4.0 s. Until the
  title 816 to 831 KB are loaded, about 4 % more than in 1.7.2.
- **When a body fails.** All six bosses were broken on purpose. Every time somebody stood there, could be hurt and died; the Hulk, the
  Colossus and the Twins were also played in Chrome to the end of the level, and with the bosses' own acts the Queen, the Juggernaut and
  Prime: the stand-in died after 8.8 to 17.5 s.
- **The faces in the FIELD GUIDE** are at most 3,946 B each. The page asks for them when the guide opens, and they are there offline. The
  longest frame of the guide's first opening, processor slowed 4 times: 222 ms (342 ms without them; single openings 152 to 424 ms).
- **The smaller fixes:** in 2,160 frames with 1,265 lost soldiers no two red numbers lay on each other. In 36 simulated escort rides the
  squad's number stayed at least 6 px inside the picture; before the fix it did not in 18 of them.
- **HORDE in a wide window:** five levels in four window sizes. In 29 of 44 pictures of a roaring or dying boss a bar covered part of his
  face, now in none; nor in any of 52 pictures of him standing at the wall.
- **Four of the new sounds** were measured, not heard (loudest 50 ms): the Queen's hiss −14.3 dB, the Juggernaut's whistle −14.5, the
  Colossus' sneeze −12.2, the round twin losing his air −16.9 (through a simulated phone speaker). The bosses' common roar has −14.1.

## Known issues

- **A big army hides part of the show.** From about 400 soldiers on, the block and its number cover the middle of the road: the front of
  the Queen's gown, for example. When the squad stands right in front of a dead head, the digits lie over the face; only the dark plate
  behind them turns pale. On a 360 × 640 phone part of the Juggernaut's helmet is behind the number until 2.3 s into his death, and the face
  of the flat twin from then on. In a HORDE level the pieces the Colossus bursts into are lost among goo and zombies.
- **The health bar covers a detail for moments:** the Queen in the first 0.2 s, the tall twin's axle for 0.3 s, the spikes on his head as the
  last hits lift him off his feet, Prime's lamp and upper crystals for 0.6 s of his rage.
- **HORDE on a small upright phone.** At 360 × 640 the progress bar, the name, the health bar or the number LEFT covered part of the face
  in 9 of 11 pictures of a roaring or dying boss; the layout there is still 1.7.2's. At 412 × 915 the faces are free. In a landscape window
  that is higher than 500 px, but under 850 px wide or almost square, a bar can still cover part of a face.
- **With reduced motion** the camera stays back, so the entrances are smaller. The Hulk and the Queen come from above behind the health bar
  for about half a second, Prime's lamp passes behind his name and the bar, and on a 360 × 640 phone the bar cuts the Queen's crown for most
  of her entrance. The round twin is squashed although nobody jumps on him. In a wide HORDE window the bars go back to the middle 1.5 s after
  the boss's death instead of waiting for the results.
- **In a wide window the bosses are small** outside HORDE levels, and the finer jokes are easy to miss. In a HORDE level the name and the
  health bar lie over the boss's face while he walks up to the wall, small and far away, for 2 to 9 s. Once he stands there it is free.
- **On Low there is little steam and dust,** and the violet cracks in the road do not show when Prime dies.
- **A blow can cut a rage short:** the Juggernaut's, if one of his charges is running when he falls to 25 %; Prime's, if he begins to rage
  within half a second of losing his armor; any boss's, if he falls to 25 % as he walks up to the squad after ENRAGED, because he bites then.
  Only the act is cut, he rages all the same.
- **Prime's death at night** colours the whole picture violet for about 0.3 s.
- **When both twins die at once** there are two bursts, about 0.7 s apart.
- **Quick beats look like jerks:** the armor tearing off, the roar after it and the rearing up in rage. If a volley of acid follows right
  after acid rain or a change of phase, the boss's head is still on its way as the balls leave his mouth.
- **Small things left as they are:** the tall twin's manhole cover is hard to see while it rolls, dark on a dark road. The green and the
  violet wave of a burst end at the kerb in round corners. As the Colossus climbs out, his right arm cuts through the rim of the hole for a
  moment. Prime's lamp post drops about 1 m within one frame when he lets go of it; after the burst it lands far down the road without a
  sound of its own. In a landscape HORDE window the wall and its repair buttons are about 7 % smaller while the boss is there. The label
  STAGGER! can hang in the air for up to a second after his death, as in 1.7.2.
- **The stand-in is plain:** an ordinary Brute grown big. If a body fails before anything was built, a slow phone may stand still for a
  moment; how long was not measured. If the Brute failed too, the game would end in its error screen.
- **Not tested:** a real phone (frame rate, vibration, warmth), Safari and Firefox. The sounds were only measured, and the four of the
  bosses' own acts were not in the owner's preview either, so nobody has heard them. The Colossus' own acts were looked at on L15, in the
  night district, and in one HORDE level (L84), not on the NIGHT levels he also ends (L38, L45, L58 and others).

What stood on 1.7.2's list is unchanged.

## What the owner should check on the phone

- **Update.** Tap "Update — tap to reload" or start the game again. The title reads **v1.8.0**; level, coins and ranks are as before.
- **The six bosses:** L1 Hulk, L5 Queen, L10 Juggernaut, L15 Colossus, L16 Twins, L20 Prime. Do you see at once what each of them does when
  he arrives, rages and dies?
- **Fairness.** While a boss rages: do you still see every red ring, red lane, acid circle and zombie in time?
- **Smoothness** when he arrives, when his armor goes and when he bursts. If it stutters, say which quality SETTINGS shows.
- **Sounds,** above all the four nobody has heard yet: the Queen's hiss, the Juggernaut's whistle, the Colossus' sneeze and the round twin
  losing his air. Is one of them, or the goo, too loud, too frequent or annoying?
- **Vibration** when he lands, when his armor goes and when he bursts.
- **ENDLESS** past the first boss, and a HORDE level with a boss (L4): does a dead boss hide a gate or a zombie? In ENDLESS: does the music
  come back a few seconds after his death?
- **On the computer,** a HORDE level in a wide window: is the boss's face free once he stands at the wall?
- **FIELD GUIDE:** the faces.
