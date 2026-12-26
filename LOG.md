# Log

Times are local (-03). Differences are what the comparison with the original found, with their cause.

## 2026-12-26

- 13:22 start. 13:33 first version of the whole simulation (power, scans, zones, traffic, budget, evaluation, messages, disasters, sprites, files) written from the source, all of it before the first check.
- First `blood check`: 4 definitions refused (a value returned where none was declared, two literals without a type, one needless conversion). Before that, two constants declared twice.
- First comparison: no difference after loading 32 city files and a new city. No difference in 1 year, 20 years (506,913 states) and 100 years with moving tiles and another seed (2,534,433 states).
- That looked too good, so five faults were planted. Four were noticed. The fifth, a factor used only on the hardest level, wasn't: no city file is on that level. To be covered by scripted players (A-04).
- Not ported, because nothing in the original engine ever reaches it: the bus, sprites under the player's control, dithered smoothing, the heat toy (`simHeat`), the second map (`mop`).
- One limit that the original doesn't have: 200 moving objects.
- WebAssembly runs without a change to the source.
- Tools, terrain, scenarios and scripted players: again no difference with the original. 80 planted faults: 55 noticed, 24 not, 1 refused by the compiler; the cases were too poor (cities without people), so players now also play in the 32 city files.
- The page: first drawn with WebGL 2, which the first browser we opened it in doesn't have; now Canvas 2D.
- The automated play-through found: on a phone four of the five speed buttons lay outside the screen (seen in the picture, not by the first version of the test).
- Planted faults again, with players in the 32 city files: 64 of 80 noticed. One group of the others was a real gap: the news for the player weren't compared. Now they are (number, place, picture, importance), and nothing differed. The table of moving tiles is now a test against the original's table. Of the rest some can't change anything, others need rare cases.
- Size: functions that wrap instead of checking for overflow (`build/wrap.py`) made the module smaller and more than twice as fast. A packer of our own for the pictures would have saved about 6,500 bytes more and made the visitor wait 1 to 3 seconds: dropped. Lossless WebP was bigger than letters with Brotli.
