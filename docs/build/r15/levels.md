# 1.9.0, part B: LEVELS in pages

## What the player sees

LEVELS is the road as a list of places. A page holds six places, one row each: the name in the place's own colour, then its five levels,
the finale (red, with the skull) last. The title says which levels the page shows ("LEVELS 31–60") and stands between two big arrows. A
sideways swipe on the map turns the page too; with a mouse the wheel does, with a keyboard ← →, Page Up / Down, Home and End.

- **Every opened level can be played, always.** Until 1.8.1 the screen showed levels 1 to 30 and the last thirty opened ones: with 61 open, 31 was gone.
- **The road ahead is there.** Places not reached yet stand locked under their names, up to the end of the shipped road (level 70). After the
  last one comes a row THE ROAD GOES ON with empty outlines that fade out. A place that is not shipped is never named.
- The screen opens on the page of the current level. Its tile says **PLAY**. After the HARD sheet the page stays where it was.
- ENDLESS moved from the grid (after level 10) into the head, beside HARD, so it is there on every page. It opens after level 10, as before.
- Stars, type badges, night tiles, the ring for levels that changed, HARD view, counts and marks, both legends: as before. The legends stand at the
  foot of the map now.

## How it works

`js/data.js`: `LEVELS.map` = 70, the last level of the shipped road. **A release that adds places raises it**, nothing else on this screen
needs a change. New strings in `STRINGS.levels`: `range`, `page`, `prev`, `next`, `more`.

`js/ui.js`:

- `_buildLevelGrid()` builds six rows of five tiles once. `_fillLevels(home)` fills the screen in place: the HARD pill and its counts, the ring's
  legend, ENDLESS, then `_fillPage()`: rows (`_setPlace`), tiles (`_setTile`, writes only what changed), range and arrows. `home` = the screen
  opens: to the page of the current level. The road ends at `max(LEVELS.map, the end of the place the current level stands in)`.
- `_showPage(p)` turns the page (arrows, swipe, wheel, keys). It renumbers the same thirty tiles, sets `_shownStamp`, so that a press that began on
  the page before starts nothing, asks for the scroll position in the next update (`_scrollLevels`: from the top, or the current tile in the
  middle) and slides the page in over 180 ms. At an end of the road the page only gives a little. Reduced motion: no slide.
- `_swipe(e)`: finger or pen. css `touch-action: pan-y` gives every up or down drag to the browser's own scrolling (a `pointercancel` ends the
  swipe), so scrolling is as good as it was. The page turns at 48 px, or at 24 px in a flick (from 0.25 px per ms on).
- `_wheelPage(e)`: only when the page fits and there is nothing to scroll; one page per wheel gesture. A pause of 0.2 s ends a gesture, measured on the
  ui's clock, where a frame counts 50 ms at most on a device that runs well: a slow frame never turns two pages. Otherwise the wheel scrolls as before.
- `_turnKey` / `_pageKey`: the keys. Page Up / Down scroll first and turn when nothing is left to scroll. A held key turns one page.
- An arrow at the end of the road is `aria-disabled`, not `disabled`, so it keeps the keyboard's focus. The arrows' labels say where they lead
  ("Levels 31 to 60"); a row is a `group` with the place's name; a tile's label ends with the place, as before.

`css/game.css`: the LEVELS rules (section 11, legends and badges further down) and their sizes (section 15). The rows share the height that is
there (`1fr`, tiles 44 px tall at least), so one set of rules fits phones and tablets. In a landscape box two places stand side by side (three
rows to a page) from 568 px on. `--d-rgb` on a row is the place's accent: the name, and a faint tint at the foot of its tiles. `.tile` has no transition of
its shadow any more: a page turned faded thirty of them, frame by frame.

`index.html`: `#levels-head` (arrows, title, HARD, ENDLESS), `#level-grid` is the scroll box around `#levels-page` and `#levels-foot`.

Nothing else reads the old window. `js/level.js` still prefetches the current level and the thirty before it when LEVELS opens; that covers the page it opens
on. Levels of earlier pages are generated at the tap, with the spinner, like every tile that was not ready before.

## Sizes

| Window | A page | Tiles (px) |
|---|---|---|
| 412 x 915 | fits; with Large text too | 68 x 68 (63 to 65 tall with the ring's legend or Large text) |
| 360 x 640 | all six rows in view, the legends 18 to 45 px below the fold | 60 x 44 |
| 768 x 1024 | fits | 101 x 80 |
| 915 x 412 | fits: three rows of ten | 78 x 59 |
| 1280 x 800 | fits: three rows of ten | 103 x 92 |
| 320 x 568, 568 x 320, 512 x 297 | scrolls; arrows, range and BACK stay | 44 x 44 at least |

Arrows 50 x 48 px at least (55 x 51 at 412). Large text at 360 px scrolls 28 to 99 px.

## Cost

At 4 times CPU slowdown, 412 x 915, LOW, 61 levels open (median, in brackets the slowest of 9 to 12):

| | 1.9.0 | before |
|---|---|---|
| a page turned: script | 4 ms (11) | - |
| a page turned: style and layout | 27 ms (67, the first turn after the start) | - |
| a page turned: tap to painted | 120 ms (180) | - |
| the screen opened: style and layout | 21 ms (54) | 42 ms (105) |
| the screen opened: tap to painted | 90 ms (180) | 156 ms (268) |

Download: js +1,289 B, css +985 B, index.html +103 B (gzip).

## Checks

With real touches, keys and wheel events in Chrome (tool: harness r15/rest/levels-check.mjs, all passed):

- Frontiers 1, 5, 11, 30, 31, 60, 61, 66, 70, 71, 135: the screen opens on the right page with the current level in view; every opened level is on a
  page and can be tapped, no level or place past the end of the road, names, ranges and arrows right on every page.
- Swipes: both ways, begun on a blank outline or a locked level, too short, a flick, at the ends of the road, down the page, slanted, cut off by a screen
  change; none of them starts a level. A tap that wobbles by 3 px does.
- Keys, wheel, trackpad, mouse drag, HARD view and sheet, ENDLESS, the phone turned, Back, Large text, reduced motion, what a screen reader is told.
- 45 seconds of random input (taps, swipes, two fingers, keys, turning the phone, HARD, other frontiers, leaving in the middle of a touch): no error, no page left
  shifted or half filled.
- Pictures with a check for anything small, cut, outside the window or over a name (levels-look.mjs): more than 20 window sizes from 320 x 568 to 2560 x 1080.
- The level scripts of 1 to 75 are byte-identical to the build before (two seeds each).

Not checked: a real phone, Safari and Firefox.

## For the big documents

- ARCHITECTURE.md: line 1328 (the markup), 1401 (the tile's band: now `--d-rgb` on the row), 1408 (the skull legend stands at the map's foot), 1417 (the 30-tile
  window: gone, see above), 1360 (scroll boxes: `#level-grid` as before, it holds the legends too).
- GDD.md: line 584 (4-column grid, 8 / 6 / 4 columns in landscape, ENDLESS tile after L10: replaced by the above).
- 1.9.0's release notes: the first section of this file.
