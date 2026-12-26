# Bloodopolis

**1,000 living cities in one browser tab.** Each is the whole city game of 1989, and each is governed by a small program that an AI wrote. Zoom out: a country. Zoom in: a street. Take over any city, and be its mayor.

![A city whose mayor draws hearts](docs/heart.png)

Written in [Blood](https://github.com/anomalyco/blood) by an AI agent.

- **The game:** homes, shops, industry, roads, rails, wires, taxes, fires, floods, tornadoes, earthquakes, meltdowns and one hungry monster. Eight scenarios, new land from any number, saves, links that carry a whole city. Desktop and phone, English and Spanish. The sounds are made in the page. Sizes: [SIZES.md](SIZES.md).
- **The country:** a thousand cities at once, each with the full simulation, and one zoom from the coast to a street.
- **The mayors:** sealed Blood programs. The compiler refuses one that wants the network or the disk; one that never ends is stopped by its budget of steps. **Give [MAYOR.md](MAYOR.md) to your AI and send its mayor:** the page takes the file ("Bring your mayor"), and a pull request brings it into the country for everybody.

## How it was made

The engine was written from the C++ source of [Micropolis](https://github.com/SimHacker/MicropolisCore), the free version of the original. Both run side by side, and after every single step the whole state is compared: every cell of the map, every sprite, every counter, every random number, every message. `LOG.md` tells what was compared, what was found, and what is left out.

## Build and check

Needs Blood 0.0.23, clang with wasm-ld, binaryen, Python 3; for the smallest page also bun and brotli.

| Command | What it does |
|---|---|
| `sh build/build.sh` | Native engine, WebAssembly, and the page: `out/index.html` |
| `sh build/reference.sh` | The original engine, for the comparison |
| `python3 check/lockstep.py --years 20 CITY...` | Original against port, after every step |
| `node check/wasm.mjs 10 42 CITY...` | WebAssembly against native |
| `python3 check/coverage.py 80` | Plants faults and tells which are noticed |
| `python3 mayors/build.py NAME` | Checks and builds a mayor |
| `node mayors/try.mjs NAME planner` | Thirty years on six lands |
| `node check/country.mjs URL 10` | The country against the native engine, and its speed |
| `node check/play.mjs desktop` | Plays the page like a person (also `phone`) |

## Licence

GPL-3.0-or-later with the additional terms of the original: see `LICENSE` and `NOTICE`. Bloodopolis is a modified version, not the original program, and has no connection with Electronic Arts. The pictures and the scenario maps come from MicropolisCore at the commit named in `NOTICE`.
