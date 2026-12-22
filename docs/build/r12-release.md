# Round 12: release 1.7.1 (fast and smooth)

1.7.0 changed how the levels play. This release leaves the levels, the balance, the economy and the save alone and works on
everything around them: how much a player downloads, how soon the title is there, and the frozen frames the first time something new
appears in a run. Three small leftovers of round 11 come with it.

## What changed for the player

| Area | 1.7.1 |
|---|---|
| Download | A first visit takes 1.06 MB instead of 2.80 MB. 1.7.0 sent most game files twice on it, once to the page and once to the worker that installs the game. An update takes 0.93 MB this time (the new three.js build is in it), later ones about 0.8 MB; the files of 1.7.0's update were 1.4 MB. |
| Start | The title comes first, and the work that used to keep it waiting goes on behind it. Measured on the build PC: about a third sooner for a returning player. PLAY works from the first title frame; if something is not ready yet, the button shows its spinner until the run starts. |
| No first-time stutters | The first bite, crate, weapon start and boss phase change no longer freeze the picture (up to 0.2 s before). |
| HARD on LEVELS | While the HARD view is on, its button counts the progress, for example "HARD 12 · IRON 3". |
| 4-digit MAX | The dark plate behind a BOSS TOLL number from 1000 up now lies behind all four digits, and the white chevrons of the frame no longer touch them. |
| Escort | The results line "Delivered 12 of 14 — lost 2" also stays on one line when the web font fails to load. |

## How it was built

Measured first: where the start spends its time, what a first visit downloads, and which frames freeze on a fresh browser profile
(seven levels, 32 frames over 40 ms). Then PLAN-1.7.1 and three packages, each built in its own worktree: P1 the lighter download,
P2 title first and the stutters, P4 the small extras (there is no P3). They were merged onto `r12-171`
in the order P1, P4, P2 without a conflict, and two independent checks tested the merged build: check A the download, the update and
offline play, check B the player's path. Both passed with no blocker and no major. The package notes are under `docs/build/r12/`.
Commit ids and branch names here are local build branches; only the squashed release commit is published.

**After the checks** (main session, 2026-12-16), both answers to their reports:
- The six icons take 43 % fewer bytes (283 → 162 KB) with the same pixels: `tools/make-icons.js` now uses PNG's row filters. A
  separate decoder found every pixel identical.
- The build stops when `css/game.css` holds an escape outside a string. Check A had found two such spellings whose meaning the
  stripper would change; the game uses neither.

Only the six icons and the stamp line of `dist/sw.js` differ from the build both checks tested. The proof of the shipped scripts, the
update from 1.7.0 and the new player's first visit were run again on the final build.

**Players now run `dist/`, not `js/`.** Until 1.7.0 `dist/` was a plain copy of the sources. Since 1.7.1 the packager writes the
scripts and styles without comments and indentation, and proves for every script that it is the same program on the same lines; if it
cannot, it stops before `dist/` is touched. So test the built `dist/` (`tools/smoke.js --root dist`). The size caps of
`tools/package.js --lint` count the shipped bytes: 2,100,000 raw / 600,000 gzip.

**Decisions of the main session:**
- **The first start ever on a device keeps the boot screen for longer.** No shader is in the browser's cache then, and with the title
  first it stood still 13 and 15 times in its first 4 s. `save.fresh` (no save was found) tells that start.
- **A returning player whose shader cache is empty** gets the title first all the same. An update of Chrome or of the graphics driver
  empties the cache. On the build PC the title then comes 1.7 s sooner but has 9 to 11 jerky frames in its first 3 s (the longest
  0.27 s), and a run starts as soon as before. Accepted: nothing in a run is affected, and Windows is the slow case for building
  shaders. If it shows on the phone, the remedy is to remember the browser's full version and use the first-start path when it has
  changed.
- **LEVELS and the Field Guide are filled behind the title but not painted.** Painting their hundreds of parts would stop the title
  for longer than their first opening takes.

## Measured

On the build PC, 1.7.0 → 1.7.1, medians, the two builds alternating in one session. Nothing was measured on a phone.

- **Download** (a server that answers like GitHub Pages, three.js and the fonts from their real hosts, bytes on the wire): a new player
  until the game is installed 2,799,930 → 1,062,038 B (-62 %). The update from 1.7.0: 926,150 B, of which 785,814 B are game files
  (1.7.0's own: 1,384,755).
- **Shipped size:** js/ 3,212,538 → 1,935,413 B raw, 1,004,785 → 559,551 B gzip; css 51,988 → 24,908 B gzip; the three.js build
  265,698 → 171,608 B gzip; icons 283,394 → 162,403 B.
- **Title, returning player** (L56 save, 6 runs per build): 6,563 → 4,342 ms with the CPU slowed 4 times, 1,752 → 1,175 ms at full
  speed. From the launch to the first frame of a run with PLAY in the first title frame: 6,393 → 5,370 ms and 1,286 → 1,064 ms.
- **First start on a device:** about as long as before (7 to 9 s here, most of it the graphics driver building the shaders).
- **Frames over 40 ms in whole levels, fresh browser profile** (L1, 30, 44, 45, 46, 47, 48): 32 → 0.
- **Nothing changed in play.** The level digest equals `docs/build/r11/digest-170.json` on all 384 rows, played on the shipped files.
  348 whole frames without a 4-digit MAX are the same to the pixel with the old and the new gate shaders.
- **The update keeps everything.** From 1.7.0 and from 1.6.0: one tap, the save byte for byte, offline start and PLAY. Killing the
  browser in the middle of it, or cutting jsDelivr off, left 1.7.0 working and the next try complete (81 of 81 checks in check A, 13
  of 13 again on the final build).
- Taps: 54 cases in the first 3 s of the title at 4 times slower CPU, each led to the right screen, and nothing hidden reacted.
- `smoke --scenario all` CLEAN on the sources and on `dist/`; on software GL the whole set on P2's branch and level 1 on `dist/`. Static
  tools clean; validate-levels prints what it printed for 1.7.0.

## Known issues

New or noticed in this round:
- **A jerky title for about 3 s** on the first start after an update of the browser or the graphics driver (see the decision above).
- **On the first start ever** the title has one or two frames of 0.1 to 0.17 s while SHOP and SETTINGS are painted (1.7.0: one of 0.2 s).
- **A press on PLAY late in the painting,** at the moment 1.7.0's title used to appear, starts the run later than 1.7.0 did: 0.5 s with
  the CPU slowed 4 times, 0.1 s at full speed. The spinner shows meanwhile. A press in the title's first moments starts it sooner than
  in 1.7.0.
- **A release that lands in the middle of a worker's install** can store a mix of old and new files. The same as in 1.7.0; the game
  started all the same in the test, and the next launch puts it right. For a later release: compare the build stamp before the install
  ends.
- **The fonts are stored on the second online start,** as in 1.7.0: whoever goes offline straight after the first visit sees the
  fallback font until the next online start.
- **Escort results line:** on a device with neither Impact nor a condensed face and without the web font, a two-digit "lost" number
  still wraps at 320 px or with Large text.
- **Not tested:** a real phone, Safari and Firefox.

Carried over from 1.7.0 (docs/build/r11-release.md), all of them level tuning: HARD with all four modifiers for a perfect reader, late
dead tolls on L121-300, the position habit and the thin calibration past L60, early chases at rank 10, and the chase 3-star fractions
at L57 / L62.

For a later round (design work): FUSE alone, HORDE hold cost and the Hulk Twins against a sweeper (docs/build/r10-release.md).

## What the owner should check on the phone

- **Update.** Open the installed app: the "Update — tap to reload" pill shows, or the next launch updates. The title then reads
  **v1.7.1**, and level, coins and ranks are as before.
- **The title.** It should be there sooner. Does the road behind it move smoothly in the first three seconds? Look again on the first
  start after a Chrome update.
- **PLAY at once.** Tap PLAY the moment the title appears: the button spins briefly, then the run starts.
- **In a run.** No hitch at the first bite, the first crate, the first weapon and the boss's phase changes.
- **A 4-digit MAX** (L56's first try: "-270 | MAX 1120"): all four digits stand on the dark plate. Are they readable in time?
- **HARD on LEVELS.** Tap HARD: the button shows how many levels have a mark and how many are IRON.
