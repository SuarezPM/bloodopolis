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
