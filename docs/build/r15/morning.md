# 1.9.0, part A: the morning after level 60

For the authors of GDD, ARCHITECTURE, DISTRICTS and the release note. Built on r15/places 951b689.

## What the player sees

COLOSSUS PRIME is dead, his gold still flies. The HUD fades, two black bars close in, and the torches of the army go out one after another, a click each,
while the camera sinks behind the last men. Black. Then the sun comes up over BLOSSOM VALLEY: night blue, rose, gold, a clear spring morning. The soldiers
march into it, dark, with a bright edge; the wet road carries the sun towards the player; the trees come out of the dark on both sides; petals drift past.
"THE SNOW IS BEHIND YOU." "THE LAST SHIP LEAVES FROM THE HARBOR." The camera climbs with the sun and on to where the game has it, and the results open over
the spring morning. NEXT starts level 61. 5.8 seconds.

- **Once.** After it has ended or was skipped it never plays again: not on a second win of level 60, not on HARD.
- **Any tap, click, Enter or Space ends it** (from 0.4 s on), in its last picture, and presses nothing else. "TAP TO SKIP" stands small in the lower bar.
- **Who is past level 60 already, or closed the game in the middle,** sees the same film once on the title: the snow street at night with the title's 25
  men, a picture that stands from the start, black, the same sunrise; then the logo and the buttons fade in. The title of that visit stands in BLOSSOM VALLEY,
  also for a player past level 65.
- Reduced motion: the camera stays where the game has it; light, petals and lines are the film. Low quality: the same film, the sun with a softer glow.
- A pause or a hidden tab stops it. Quitting and restarting work as during the boss's death: the win is in the save, the film counts as not seen.

## How it works

`js/scenes.js` (`ctx.scenes`) is the player and the score. A film is one entry of `FILMS`: when it plays (`after`), its hint id, its light (a list of
`[second, district table]`), two camera poses for portrait and two for landscape, the seconds of its lines. The game draws it itself, with its own road,
army, sky and programs. Nothing is allocated per frame while it plays.

- **The win:** `level.finish` commits (stars, coins, level 61 open), then asks `_film()`. That writes the save, starts the film and moves `_finishAt` to its
  end. The second `finish(true)`, from the clock or from a skip, ends the film and presents the results as ever.
- **The title:** `level.quitToTitle` asks `scenes.next(highest, true)`. If a film is due, the title opens in the film's first place and the film plays over it;
  at its end `level.arrive` gives the title its place, its music and its idle work (which waits meanwhile). `_start` puts the camera and its light into the
  title's pose at once (`render.idleCamera(true, true)`) and the men on their feet (`squad.stand`); otherwise one sees the camera
  swing in (0.3 s) and the men pop up one after another (1.3 s) when the loading screen leaves.
- **The light:** `render.filmLight(table)` resolves a table once, at the start. `render.mixDistrict(a, b, k)` writes the blend of two of them into the
  uniforms: sun, sky, fog, road, exposure, bloom, weather. The place itself changes in one frame, in the black (`_change`): both places have the same values
  there (`DARK`), so nothing jumps. The moon goes out where it stands: on its way to `DARK`'s own direction it would sweep the shadows round. On Low no exposure
  reaches the goo on the road: `fx.update` takes the black (and the dimmed entrance of COLOSSUS PRIME) from its brightness, `uCover`.
- **The night:** the film keeps the night's programs to its end. With the torches off (`night.rest`) they draw exactly the day, so no program is compiled or
  switched. The next level's `setNight` cleans up as after any night. `night.dim(k)` puts the torches out one by one.
- **The camera:** `render.shot`, the one of the boss entrances, with a new last argument: 0 keeps the shadow box with the army.
- **Shadows** can be lighter (`render.shade`, under 1): a low sun over 700 men would lay the whole road in black.
- **The wet road** is the road's own roughness and puddles, a table's `road` values. It is dry again in the morning, and dry in the title's night, whose low
  moon would flash in it. The puddles' noise has a jump at every seam of the road's 30 m segments (it always had). On a wet road one saw a straight cut through a
  puddle, so the last 1.25 m before a seam run over into the next segment when the puddles cover more than 0.25, the most a level has: levels look as before.
- **ui.js** shows the block `#scene` (bars, lines, one button as large as the screen) and hides the HUD or the title through classes on `#ui`:
  `film`, `film-title`, and `film-out` for the 450 ms in which the bars leave; the button stays on top that long, so a double tap presses nothing below.
  Only the bars take that time: the words go at once, and the fight's HUD and the army's number (fx) do not come back for a moment under the results.
  `film-title` hides every screen but the loading screen and `#overlay-msg`: "Reloading graphics" can come at any time.
- **Sound:** the torches' own click, silence, then the cue `dawn`: six soft voices on A and E without a third (it fits the results' chime and the title's pad) and
  five notes of birds. The film plays without music; the results or the title start theirs. On the title of a fresh page it is silent: a browser gives
  no sound before the first tap.

## Contracts

- Events: `scene:start { title, lines }`, `scene:line { n }`, `scene:dawn`, `scene:end { title }`.
- Save: one more hint id, `scene.morning`. A 1.8.1 build keeps it.
- **A test or a tool that opens the title with a level past 60 needs `hints['scene.morning'] = true` in its save**, or it photographs the film.
- **Another film** is another entry in `FILMS` and its lines in `STRINGS.scene`: no other file changes. On the title the first film of the
  list that is due plays, one each time the title opens. A film has two lines at most (`#scene-text` has two spans).
- A film's tables must agree in both places at the second `cut`: a place's props, skyline and kind of weather are put up there.
- If a film cannot start or breaks off, it counts as seen and the game goes on.
