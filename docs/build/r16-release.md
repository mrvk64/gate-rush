# Release 1.9.1: HARD is fair on chases and escorts

Built 2026-12-25 on top of 1.9.0. HARD is milder on every CHASE level and on ESCORT levels from 45. Nothing else plays differently: not the
normal game, not HARD on runs, nights and hordes; no level, price, star, save, look or sound has changed. One wrong number on the results of
an escort is repaired.

## Why

1.9.0 measured HARD on the late levels and found chases and escorts almost impossible with every modifier on. The owner asked for an easier one.
Measuring all of them showed that it was not only the late ones: a strong bot with every upgrade lost nearly every chase from level 12 on.
HARD had been tuned on one chase (44) and one escort (42) only.

## What changed

- **Milder modifiers on these two types**, for the same coins and the same mark. The card you start HARD from shows the numbers of the level:

  | Modifier | Chase | Escort from level 45 |
  |---|---|---|
  | GLASS | claws bite 1.25× harder (was 1.5×) | grabs fill 1.1× faster (was 1.25×) |
  | TIGHT | `+` gates fill to 3.5× (was 3×) | `+` gates fill to 3.75× (was 3×) |
  | THICK | surges 10 % tougher (was 20 %) | zombies 5 % tougher (was 10 %) |

  With TIGHT, an `x` gate's step costs ×1.08 on a chase and ×1.04 on such an escort (was ×1.15).
- **A spitter's acid is the normal acid there.** GLASS also made it take 3 soldiers instead of 2 on these two types, and the card never said so.
- **The card's THICK line on a chase says "Surges 10 % stronger"** instead of "Zombies tougher": there the modifier only makes the horde behind
  surge harder. It was so before, the card just said it wrongly.
- Escorts below level 45 were fair already and stay as they were, with acid that takes 3 soldiers on GLASS.
- **The results of an escort compare like with like.** They named the best number of soldiers next to the people delivered ("5 survivors · Best
  905", on a truck for 20), and NEW BEST! hardly ever came. Now both count the people delivered. The save always kept that number.

## Measured

Wins of tries, every upgrade at rank 10, all three modifiers. Among the 16 roads a level are those of a player's first eight tries.

| | Before | After, the 8 roads used for tuning | After, 8 new roads |
|---|---|---|---|
| Chases 12 to 82, strong bot | 11 of 96 | 60 of 96 | 62 of 96 |
| Chases 12 to 82, typical bot | 10 of 96 | 39 of 96 | 47 of 96 |
| Escorts 48 to 79, strong bot | 5 of 40 | 25 of 40 | 19 of 40 |
| Escorts 48 to 79, simple bot | 0 of 40 | 2 of 40 | 2 of 40 |

- By level, strong bot, 16 roads: chases 12: 6, 22: 4, 27: 12, 33: 11, 37: 13, 44: 14, 49: 14, 57: 8, 62: 11, 69: 7, 74: 10, 82: 12; escorts
  48: 13, 54: 10, 67: 5, 73: 8, 79: 8.
- **One modifier alone.** On a chase TIGHT costs the most, and GLASS alone costs a strong player almost nothing. Strong
  bot, chases 57, 62 and 69: GLASS 19, TIGHT 12, THICK 20 (with 5 % fewer soldiers), none 20 of 24; escorts 54, 67 and 79: GLASS 19,
  TIGHT 19, THICK 18, none 21 of 24.
- **Without HARD** the strong bot wins 41 of 48 on the chases 12 to 44, so HARD is still clearly harder.
- **Very late levels**, strong bot, 8 roads a level: chases 94 to 124 win 21 of 40 (before 1 of 40), escort 89 wins 6 of 8, escorts 92, 98 and
  104 win 3 of 24 (without HARD 10 of 24).

## Checks

- Every number of HARD for levels 1 to 200, all types: only the ones above differ. All 11,625 values and texts of `js/data.js` compared with
  1.9.0: the new table, the card's lines and one Field Guide line.
- The scripts of levels 1 to 100 with three seeds each and 240 stretches of ENDLESS are identical to 1.9.0.
- **What must not change does not:** chases and escorts without HARD and escorts 28 and 42 on HARD, played by bots in 1.9.0 and in this build:
  24 of 24 runs identical. Runs, nights and hordes on HARD: 12 of 12 identical.
- The card was looked at for a run, a chase and a late escort on four phone sizes, with normal and with large text; the results of two escorts
  and of a chase after a bot had played them.
- Saves: `tools/check-save.js` passes; a mark won on the old HARD stays. Smoke tests of the shipped files on a phone, on a desktop and in the
  claude.ai shell: no error of the game. In one of three runs in the claude.ai shell Chrome logged that a framed page may not take the keyboard
  focus before the first tap; 1.9.0 has the same message now and then, and it does no harm.
- Two independent checkers: one read the code and counted all figures again from the raw rows, one used HARD like a player (cards, runs, retry,
  normal, next, marks, coins, saves from and to 1.9.0). Their findings are repaired or named here.
- Shipped js: 1,641,723 B raw, 540,381 B gzip (caps 2,100,000 / 600,000). `sw.js` v18.

## Good to know

- Escorts from level 92 on stay very hard on HARD; they are close to the limit in the normal game already.
- HARD is made for a squad with every upgrade, as the shop says. With fewer it was not measured.
- Chases 12 and 22 are the steepest on HARD. They are hard for a squad with every upgrade without HARD too; that was known since 1.6.0.
- **Not tested:** a person playing it. The bots react perfectly evenly and never get nervous.
