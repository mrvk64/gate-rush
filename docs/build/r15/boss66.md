# Round 15, part C: the boss of level 66

For the authors of GDD, ARCHITECTURE and the release note. Built on r15/places 951b689.

## What it does

The last boss of L61-65 was the Spitter Queen (the finale L65), and the first level of LOW TIDE ROAD had her again. Now **level 66 has the
Hulk**: he drops out of the sky onto the sea road, slams, charges down a red stripe from 60 % HP and rages below 25 %. L61-70 in order: Hulk,
chase, Juggernaut, Colossus (Horde), Spitter Queen (finale), **Hulk**, escort, Colossus (Horde), chase, Juggernaut (finale). No other level changes.

## How it works

- `js/data.js`, `LEVELS.curve.post.bossAt = { 66: 'hulk' }`: levels past 30 with a boss of their own instead of the cycle's
  (`BOSSES.rotation`, L21-29 over and over; finales alternate). `bossIdOf(L)` reads it first. A later release adds its levels here.
- Nothing else derives a level's boss: `levelgen.curve` (the script, the run-up, the sizes of the two BOSS TOLL gates), `holdgen` (the boss of a
  Horde), `level.js` (which boss is sculpted next in the menus, the entrance), `validate-levels.js`. Name card, tagline, HUD, hints, sound and
  Field Guide follow the archetype the boss is spawned with; the HARD sheet only asks whether the level type has a boss.
- `tools/validate-levels.js` checks the table in every run: an entry must name a real boss on a level past 30 that has one. A wrong name, or
  an entry on a CHASE or an ESCORT level (which would silently do nothing), is an error.

## Contract

An entry in `bossAt` changes that level's script: the generator sizes the last two gates (the BOSS TOLL) for the soldiers the boss costs
(`GATE_RULES.generation.trade.loss`), and the run-up's HP follows. So: compare the scripts of all levels before and after, and play the level
with the bots again. Entries belong on levels that no player has reached with another boss, or the release note says so.

## Level 66, before and after

| First visit (seed 1066) | before | after |
|---|---|---|
| Boss | Spitter Queen, 22 300 HP | Hulk, 22 300 HP |
| Last BOSS TOLL pair | MAX 780 or -200 | MAX 740 or -230 |
| HP of the last wave before him | walker 4 689, runner 985 | walker 4 472, runner 940 (-4.6 %) |
| Expected squad at the boss | 852 | 812 |

Everything else (length 1530 m, gates, waves, crates, places) is the same; so on the first three retries, where the first TOLL pair moves too. From the
fourth retry on the generator may settle on another draw of the road.

## Balance (engine bots, shop ranks as expected at L66 = all rank 10, 32 roads each, the same roads before and after)

| Player (bot) | wins before | wins after | 3/2/1 stars before | after | survivors of a win before | after |
|---|---|---|---|---|---|---|
| weak (careless17) | 19/32 | 19/32 | 0/14/5 | 0/15/4 | 556 | 575 |
| typical (human17) | 22/32 = 69 % | 22/32 = 69 % | 0/20/2 | 0/20/2 | 572 | 642 |
| strong (reader17) | 31/32 | 31/32 | 29/2/0 | 29/2/0 | 948 | 966 |

- The first visit and its seven retries alone: typical 7/8 before and after, weak 8/8 and 7/8, strong 8/8 and 8/8.
- Neighbours, typical player, 32 roads: L61 (also the Hulk) 23/32, L63 16/32, L65 19/32. L66 stays the calm first level of a new place.
- The fight takes about as long as before (median, typical 18.8 s and 19.0 s, strong 12.0 s and 13.0 s). The Hulk costs the typical player
  fewer soldiers than the Queen (median 207 instead of 288): he wins 22 of the 25 fights he reaches, before 22 of 28. Three of the 32 roads
  (retry seeds 3166, 4366, 4466) are other draws now and stop him before the boss, which evens it out. Nothing was tuned.

## HARD on L51-70 (measured only, nothing changed)

All modifiers a level allows (run, night and Horde four; CHASE and ESCORT three, FUSE falls away there), rank 10 in all, 8 roads per level
(seeds 1000 + L + 0, 100, 200, 300, 1000, 2000, 3000, 4000). The scripts of these levels and the code that plays them are the ones of 1.8.1 (only
L66 has another boss), so this is how HARD is today, not something 1.9.0 brings.

| Level type | bot | L51-60 | L61-70 |
|---|---|---|---|
| run and night, boss | strong (reader17) | 37/48 = 77 % (L51 7, L53 6, L55 6, L56 4, L58 7, L60 7 of 8) | 25/40 = 63 % (L61 5, L63 6, L65 4, L66 5, L70 5) |
| run and night, boss | typical (human17) | 0/48 | 0/40 |
| Horde | strong (reader17 + strongH) | 10/16 (L52 5, L59 5) | 10/16 (L64 4, L68 6) |
| Horde | typical (human + holdHuman), 4 roads | 1/8 | 3/8 |
| CHASE | strong (skilled) | L57 1/8 | L62 0/8, L69 0/8 |
| CHASE | typical (design) | L57 0/8 | L62 0/8, L69 0/8 |
| ESCORT | strong (design) | L54 1/8 | L67 0/8 |
| ESCORT | typical (guard) | L54 0/8 | L67 0/8 |

- Runs, nights and Hordes of L61-70 lie in the band HARD was built for (a perfect reader clears 40-65 %); the runs and nights of L51-60
  lie above it. L66 with the old boss: 5/8 on the same eight roads, so the Hulk changes nothing there.
- **Out of line: CHASE and ESCORT.** The same bots without HARD: CHASE L57 / 62 / 69 strong 7, 8, 5 and typical 4, 5, 5 of 8; ESCORT L54 / 67
  strong 7, 7 and typical 2, 1 of 8. Earlier levels with all modifiers: CHASE L44 strong 4/8, typical 2/8; ESCORT L42 strong 5/8, typical 1/8.
- One modifier at a time, wins of 24 (CHASE L57 / 62 / 69) and of 16 (ESCORT L54 / 67):

| Bot | none | GLASS | TIGHT | THICK | all three |
|---|---|---|---|---|---|
| CHASE strong (skilled) | 20/24 | 8/24 | 6/24 | 16/24 | 1/24 |
| CHASE typical (design) | 14/24 | 3/24 | 2/24 | 10/24 | 0/24 |
| ESCORT strong (design) | 14/16 | 4/16 | 6/16 | 8/16 | 1/16 |
| ESCORT typical (guard) | 3/16 | 0/16 | 0/16 | 0/16 | 0/16 |

  GLASS and TIGHT decide it, THICK (zombies 20 % tougher on CHASE, 10 % on ESCORT) costs least. HARD is not retuned without the owner's word.

## Checks

- Scripts of L1-100 x seeds 0, 100, 200 against r15/places and against 1.8.1: only the three of L66 differ; 240 chunks of ENDLESS are identical.
- `bossIdOf` on 1-1000: only 66 differs. `tools/validate-levels.js` 61-70 and 1-100: 0 errors, the same warnings as before (one of
  them, the 8 ms budget of the CHASE generator, comes and goes with the load of the computer). `--rotation`: 0 errors. The new rule catches a wrong name, an ESCORT, a
  CHASE and a level under 31 (tried one after the other).
- Seen in the game: L65 won, NEXT, the Hulk's model was ready before L66 began; name card, HUD, slam, charge, rage, death, results; lost,
  RETRY, the Hulk again. Phone (High and Low), phone sideways, PC. No page errors.
- Small and not changed: the car door he loses at phase 2 skips once on the sea like on a road (a puff of dust, no splash) and is gone 2.6 s
  later. Torn pieces of every boss do this on LOW TIDE ROAD (`js/boss.js` `_flyPlates`).
- Size: +29 bytes gzip in the shipped js, css unchanged. No new asset, no save field.
- Not checked: a real phone, the sound by ear, a person playing.
