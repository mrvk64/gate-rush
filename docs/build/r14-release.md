# Release 1.8.1: the game notices a new version when you come back to it

Built 2026-12-23 on top of 1.8.0. One change; no level, balance, economy, save, look or sound change.

## Why

Eight hours after 1.8.0 was pushed, the installed game on the owner's phone still said v1.7.2 and offered no update. A phone keeps an installed
web app in memory. The game asked for a new version only when the title was **entered**, and counted its 30 minutes in seconds in which it was
drawing. Somebody who came back to a title that was already showing never made it ask, and the browser itself asks only after a navigation.

## What changed

- `js/ui.js`: the game also asks **when the player comes back to it** (page visible again, or restored from the back/forward cache): 2.5 s
  after the return, if the last look was 10 minutes ago or more. On entering the title at most every 30 minutes, as before. All ages are
  wall-clock time.
- A look that fails does not count, whether the network was missing or the download of the new version broke off: the next one may follow
  after 60 s. Leaving the game drops a look that is still waiting for its 2.5 s, so the next return makes its own.
- The message stays where it was: "Update — tap to reload", on the title only. How it works: docs/ARCHITECTURE.md §15.4.

## Checks

- The owner's case, played in Chrome with a clock that can be moved: 8 hours in memory, a release meanwhile, back: one look, one request
  for `sw.js`, the message about 4 to 5 s after the return, the tap brings the new version. The same test fails on 1.8.0, as it should.
- Away 5 minutes, twenty quick switches, no network, a download that breaks off, a return in the middle of a level, two tabs, the first visit
  ever, a clock set back or forward, the artifact shells: each does what §15.4 says. An independent reader checked the change; the two gaps
  that check found are closed and were tested again.
- Shipped js: 1,849,400 B raw, 594,178 B gzip (caps 2,100,000 / 600,000); +182 B gzip. Apart from the version label only `js/ui.js` and `sw.js`
  differ from 1.8.0. `sw.js` v16.

## Good to know

- **This release still arrives the old way,** because the game that is on the phones now does not have the change: close the game, open it again
  and leave the title open for up to a minute. Right after its own start, desktop Chrome held the download back for 12 s to more than 45 s; going
  to another app and back let it go.
- If a player returns in the middle of a level, the new version downloads while they play, as it already did after a fresh start.
- **Not tested:** a real phone, Safari and Firefox.
