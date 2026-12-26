# Bloodopolis

**The city game of 1989, whole, in one small page.** Written in [Blood](https://github.com/anomalyco/blood) by an AI agent.

![The title: a city that writes its name](docs/title.png)

Build homes, shops and industry, lay roads, rails and wires, set taxes, and survive fires, floods, tornadoes, earthquakes, meltdowns and one hungry monster. Eight scenarios, new land from any number, saves, and links that carry a whole city. Desktop and phone, English and Spanish. The sounds are made in the page; there are no sound files. Its size, measured by the build, is in [SIZES.md](SIZES.md).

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
| `node check/play.mjs desktop` | Plays the page like a person (also `phone`) |

## Licence

GPL-3.0-or-later with the additional terms of the original: see `LICENSE` and `NOTICE`. Bloodopolis is a modified version, not the original program, and has no connection with Electronic Arts. The pictures and the scenario maps come from MicropolisCore at the commit named in `NOTICE`.
