Round 12 (release 1.7.1, "fast and smooth") package notes, as written when each package merged, in merge order (there is no P3):
  P1-LIGHTER-DOWNLOAD.txt  P1: dist/ without comments and indentation, the min three.js build, worker v13
  P4-SMALL-EXTRAS.txt      P4: the HARD progress on LEVELS, the plate behind a 4-digit MAX, the HARD sheet's copy, the escort results line
  P2-TITLE-FIRST.txt       P2: the title before the pre-painting, no first-time stutters
No level, balance, economy or save change: the run digest is still ../r11/digest-170.json, so there is no new digest file here.
Since this release players run dist/, not js/: test the built dist/ (tools/smoke.js --root dist).
After the two checks the main session made the icons smaller (P1 lists them as left) and let the build stop at an escape outside a string in the css: see ../r12-release.md.
Where a later package changed a value, js/data.js is the source of truth. Paths under E:/Temp and E:/ClaudeWork name the build machine's evidence folders and are not part of the repo.
Commit ids and branch names in these notes are local build branches that are not published. Summary: ../r12-release.md
