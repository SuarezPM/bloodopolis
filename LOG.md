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
- The owner: one launch with the country, and another name.
- The country: 1,000 cities with the whole engine, owned by Web Workers, governed by a first mayor in Blood (`engine/planner.blood`). First run on this machine: a game year of the country in 1.17 s at 60 pictures a second; with the check, 1.54 s and 59.9 (`check/country.mjs`), and 10 of 10 cities drawn at random equal the native engine. J1 ran beside it.
- The zoom from the country to a street first stopped for 351 ms, while it painted near cities; painting in parts brought the longest gap to 73.6 ms (`check/zoom.mjs`).
- The owner chose the name Bloodopolis; engine, page and texts renamed.
- Mayors as sealed modules: a package without capabilities, no imports, a copy of the city to look at, orders to give back, and `@budget(max_steps)` around it. A mayor that needs the network and one that provides the host were refused by the compiler; an endless loop was stopped after about 7 ms; the planner as an outside module makes the same cities as inside the native engine (5 of 5).
- One hour of the page at top speed (a version from before the country, without the limit of 4 years a second): 495,276 game years, no error.
- Sonnet wrote eight mayors from the one-page brief in about 9.5 minutes and 114,401 tokens; all of them govern thirty years without being stopped. The nuclear believer has 110,600 people on average where our first mayor has 66,220.
- Haiku wrote eight mayors in about 21 minutes and 190,709 tokens. All eight pass; its figures repeat exactly. Its report claimed that debugging scripts lay outside the project; the transcript shows two in `out/`, removed later. One doc line promised the highest taxes where the code asks 9 percent; corrected by us.
- Opus wrote eight mayors in about 24 minutes and 235,209 tokens; all pass and its figures repeat. The optimizer reaches 335,467 people on average, five times our first mayor; it found in the engine's source that a zone with a road that leads nowhere still grows. The artist's streets draw three hearts with an arrow. What the three models missed in the brief is in the brief now.
- With 25 mayors the country didn't start: each of six workers opened every module, and the browser ran out of address space at 150 instances. Now each mayor lives in one worker. 1,000 cities under 25 mayors: a year in 3.6 s, 59.9 pictures a second, longest gap in the zoom 62.6 ms.
- After the launch, for a paper: 400 faults planted anew, 313 of the 386 that compile noticed. Reading the others showed that the files we save had never been compared with the original's; they are equal, 138 of 138 (`check/saves.py`).
- Another model, asked to refute the paper, found that sounds had never been compared either. They are now, with the shaking of an earthquake, the call for the budget and the loss of a game. One real difference, the first of the port: planting woods, a tool that the game doesn't offer, was heard when it failed. Repaired; then 357 runs and 4,159,188 states without a difference.
