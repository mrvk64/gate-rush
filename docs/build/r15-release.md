# Release 1.9.0: two new places, a morning, and every level within reach

Built 2026-12-24 on top of 1.8.1. Levels 61 to 70 have two places of their own, a short film leads there, and LEVELS shows the whole road.
Rules, prices, upgrades and stars are those of 1.8.1, one level has another boss, and the save gets one new mark: the film was seen.

## Why

After level 60 nothing new came: the road went round to SUNSET BOULEVARD and OVERCAST HIGHWAY for the third time. LEVELS showed levels 1 to 30
and the last thirty opened ones, so a player with level 61 open could not pick level 31 any more. And levels 65 and 66 had the same boss, the
Spitter Queen, twice in a row.

## What changed

- **Ten levels in two new places.** BLOSSOM VALLEY (61 to 65) is a clear spring morning: pink cherry trees on both sides of the road, petals in
  the air, a wooden fence, flowers, lilac hills. LOW TIDE ROAD (66 to 70) is noon at the sea: a road with a stone edge in shallow water,
  sandbanks, stranded boats, red buoys, a red and white lighthouse. In a HORDE there the zombies beside the road wade. The gates are the same
  as everywhere. After level 70 the road goes round the first six places again, as it did before. ENDLESS stays in those six.
- **The morning after level 60.** The boss has fallen. The torches of the army go out one after another, the picture turns black, and the sun
  comes up over BLOSSOM VALLEY, with two lines of text. After 5.8 seconds the results open as ever. The film plays once, and a tap, a click,
  Enter or Space ends it. Whoever is past level 60 already, or closed the game in the middle of it, sees it once on the title. No video is
  loaded: the game plays the film with its own road, army and sky (`js/scenes.js`).
- **Every opened level can be played from LEVELS.** The screen is a list of places now, six to a page, each with its five levels. Two arrows, a
  swipe, the mouse wheel or the keyboard turn the page. It opens on the page of the current level, whose tile says PLAY. What lies ahead stands
  there locked under its name, up to level 70. ENDLESS stands at the top of the screen, beside HARD.
- **The Hulk on level 66** instead of the Spitter Queen. The last gates before him, the BOSS TOLL, are sized for him: MAX 740 or -230 on the
  first visit, before it was MAX 780 or -200. No other level has changed.
- **A smaller download.** The scripts ship with short local names: 540,234 B gzip instead of 594,178 B, 9 % less, although the new places, the
  film and the new LEVELS are in them. The packager proves on every build that each script is still the same program on the same lines
  (docs/ARCHITECTURE.md §15.3).
- **Error reports say where.** With short names in the scripts, the message of an error alone no longer tells who failed. So the report of
  `__gateRushDiag()` now names the file and the line also for an error in the middle of a frame and for a rejected promise.

## Checks

- **Levels:** the scripts of levels 1 to 100 with three seeds each: only level 66 differs from 1.8.1. 240 stretches of ENDLESS are identical.
  `tools/validate-levels.js` for 1 to 100 and `tools/check-codex.js`: 0 errors.
- **Rules:** every table of `js/data.js` compared with 1.8.1. New are only looks, texts, one sound and three entries: how many places the
  round has (`firstCount`), where the shipped road ends (`LEVELS.map`) and the boss of 66 (`bossAt`).
- **Level 66,** played by bots with every upgrade at rank 10 on 32 roads, the same roads before and after: a weak player won 19 and 19, a
  typical one 22 and 22, a strong one 31 and 31. Nothing was tuned.
- **Gates in both new places,** measured in the game's own picture near, halfway and far: on High and Medium every kind passes, in the middle
  and in a side lane, by day and by night. On Low the gold MAX panel close to the squad stays under the mark of 15 in both places: 13.2 and
  12.4. Two old places are weaker still there (OVERCAST HIGHWAY 11.6, FROZEN OUTSKIRTS 9.6). Three more readings on LOW TIDE ROAD are a
  little under theirs (docs/DISTRICTS.md §15).
- **LEVELS** with real touches, keys and wheel turns in Chrome, at eleven points of the journey (current level 1 to 135), then 45 seconds of
  random input; pictures at more than twenty window sizes from 320 x 568 to 2560 x 1080.
- **Save:** 1.8.1 and 1.8.0 open a save written by 1.9.0 and lose nothing, and the other way round.
- **Size:** shipped js 1,641,417 B raw, 540,234 B gzip (caps 2,100,000 / 600,000); 1.8.1 had 1,849,400 / 594,178. css 26,560 B gzip
  (+1,432), index.html 7,524 B (+213). 41 scripts. `sw.js` v17.
- **The finished game, seen by three independent checkers** (the look, save + update + speed, the code). They found six small things, all in the
  film, and all are repaired: words and the fight's bar flashed for a moment over the results after a skip; the film on the title opened on an
  empty road, on which the men popped up; goo on the road stayed bright in the black on Low; a puddle was cut off in a straight line; and
  "Reloading graphics" could not be read while the film played on the title. The film's 52 rules were tested again afterwards.
- **The update,** rehearsed in Chrome from 1.8.0 and 1.8.1 with the highest level at 56, 61 and 66: the message comes, the tap brings 1.9.0,
  the save changes by that one mark, the film plays once, and from then on the game starts and plays without a network.
- **The old places are untouched:** the pictures of levels 1, 8, 13, 18, 23, 28 and 59 and of ENDLESS (High, phone size) are those of 1.8.1,
  pixel for pixel.
- **Speed,** with the processor slowed down four times: LEVELS opens in 99 ms (1.8.1: 218). A first visit loads 794 KB (850). The film needs
  at most 27 + 8 + 14 draw calls (the budget of a level is 50 + 20 + 14) and compiles nothing.
- **The shipped files:** the packager's proof, imports, save, code book and the smoke test on `dist/` (phone, desktop, inside a frame) pass.

## Good to know

- **A player past level 60 meets the film on the next title.** That one visit of the title stands in BLOSSOM VALLEY, also for a player past
  level 65. On a page that was just opened the film is silent, because a browser gives no sound before the first tap.
- **With reduced motion** the camera of the film stays where the game has it. On Low the film is the same, the sun has a softer glow.
- **A level from an earlier page** may show the spinner for a moment after the tap. The game prepares the current level and the thirty before
  it, everything else when it is asked for.
- **HARD was measured on levels 51 to 70, not changed.** With all modifiers a CHASE or an ESCORT level there is nearly out of reach: the
  strongest test players won 2 of 40 tries. That was so in 1.8.1 too. Numbers: docs/build/r15/boss66.md.
- **A phone that still has 1.8.0** gets this release the old way: close the game, open it again and leave the title open for up to a minute.
  From 1.8.1 on the game also asks for a new version when the player comes back to it.
- **On Low** the goo in the entrance of COLOSSUS PRIME (levels 20, 30, 50, 60) goes dark with the picture now, as it always did on High and Medium.
- **The first start after an update** can pause for about 0.15 s right after the loading screen. 1.8.1 had such pauses at a cold start
  too.
- **Not tested:** the film, the new LEVELS and level 66 on a real phone; Safari and Firefox.
