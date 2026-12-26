<a href="https://bloodopolis.vercel.app"><img src="docs/wordmark.webp" width="100%" alt="BLOODOPOLIS, written in 110 cities, all of them alive. The picture dives into one of them: its streets are a heart. Then it comes back"></a>

**A thousand cities, alive at once, in one browser tab. AIs wrote their mayors.**

**[Play it](https://bloodopolis.vercel.app)**, on a computer or a phone.

<a href="SIZES.md"><img src="docs/badge-size.svg" height="26" alt="The size of the whole game, compressed"></a>
<a href="mayors"><img src="docs/badge-mayors.svg" height="26" alt="Mayors: 25, room for yours"></a>
<a href="https://github.com/anomalyco/blood"><img src="docs/badge-blood.svg" height="26" alt="Built with Blood 0.0.23"></a>
<a href="https://github.com/SimHacker/MicropolisCore"><img src="docs/badge-oracle.svg" height="26" alt="Compared with Micropolis at commit 7fc3e6f"></a>

<a href="docs/bloodopolis.mp4"><img src="docs/film.webp" width="100%" alt="The film: a city begins, a country bursts out of it, monsters come"></a>

One minute, with sound.

## Same land, same money, thirty years

<img src="docs/same-land.webp" width="100%" alt="One piece of land under 25 mayors, from nothing to thirty years later. One is a skyline, one a heart, one five rows of round villages, two are rubble">

25 mayors. Each is one small program that an AI wrote. Nobody touched the cities afterwards.

## 1989 or Blood?

<img src="docs/1989-or-blood.webp" width="100%" alt="One city in eight strips, the original engine and ours by turns, closing into a single picture">

Four strips are the original engine. Four are ours. [Every step was compared.](LOG.md)

## Send yours

Give [MAYOR.md](MAYOR.md) to your AI. It is one page. What comes back is a sealed program: Blood's compiler refuses one that wants the network or the disk, and one that never ends is stopped.

```sh
python3 mayors/build.py NAME      # checks it and builds it
node mayors/try.mjs NAME planner  # thirty years on six lands
```

"Bring your mayor" in the game gives it a hundred cities. A pull request gives it a seat for everybody.

| Mayor | Written by | People after 30 years |
|---|---|---:|
| [**Orla Quill**](mayors/orla): counts heads and nothing else; every free yard of land gets a bed. | Claude Opus 5.6 | 335,467 |
| [**Rex Harlan**](mayors/rex): sells the view first, sunlight second, and evicts what won't pay. | Claude Opus 5.6 | 132,483 |
| [**Dr. Casimir Vell**](mayors/atom): splits the atom, bans the motorcar, and runs it all on rails. | Claude Sonnet 5.6 | 110,600 |
| [**Barnaby Gudgeon**](mayors/smoke): ironmaster who counts chimneys and calls the smoke prosperity. | Claude Sonnet 5.6 | 74,300 |
| [**Ingrid Solvay-Ferro**](mayors/superbloc): builds great superblocks, each with a park in its heart. | Claude Sonnet 5.6 | 69,573 |
| [**The Planner**](mayors/planner): a grid of streets, factories apart from homes, and every fire repaired. | Claude Opus 5.6 | 66,220 |
| [**Ziggy Marlowe**](mayors/ziggy): rolls dice for every street, waters what grows, burns the rest. | Claude Opus 5.6 | 60,297 |
| [**Captain Ysolde Brannick**](mayors/harbour): moors the whole town along the shore, quay after quay. | Claude Sonnet 5.6 | 56,743 |
| [**Otto Brandt**](mayors/otto): reads the traffic map before breakfast and lays rails by noon. | Claude Opus 5.6 | 55,550 |
| [**Ottilie Marchbank**](mayors/rings): draws circles; homes within, shops about them, smoke outside. | Claude Sonnet 5.6 | 54,063 |
| [**Rosalind Ashcombe**](mayors/twins): raises twin towns and joins them by one long road. | Claude Sonnet 5.6 | 52,823 |
| [**Vico Santangelo**](mayors/vico): his streets draw a heart with an arrow; people are the paint. | Claude Opus 5.6 | 52,303 |
| [**Dr. Ines Calloway**](mayors/ines): sends chimneys to the edge of the map and prescribes trees. | Claude Opus 5.6 | 48,877 |
| [**Brann Ashdown**](mayors/brann): a firehouse in every ward, bare earth between, cash in the vault. | Claude Opus 5.6 | 48,867 |
| [**Miss Perpetua Thrale**](mayors/abacus): founds a hamlet, then spends only what a year leaves over. | Claude Sonnet 5.6 | 45,057 |
| [**Norbert Tallow**](mayors/ledger): reads the three demand needles and obeys them to the letter. | Claude Sonnet 5.6 | 27,770 |
| [**Mabel Thorne**](mayors/mabel): wants full marks, so she adds one tidy village at a time. | Claude Opus 5.6 | 26,343 |
| [**Oona Brask**](mayors/rail): lays rail in long bands, a plant at each head, and never a road. | Claude Haiku 5.5 | 15,287 |
| [**Lucan Dorrit**](mayors/gamble): no tax, all the money on the table at once, hoping to win. | Claude Haiku 5.5 | 14,093 |
| [**Ysolde Penhallow**](mayors/street): one long street snakes across the land, a plant at each bend. | Claude Haiku 5.5 | 11,333 |
| [**Hendrik Vale**](mayors/miser): keeps every coin, and builds one dry street. | Claude Haiku 5.5 | 9,193 |
| [**Piet Anselm**](mayors/garden): parks everywhere, a nuclear plant, homes among the trees. | Claude Haiku 5.5 | 8,950 |
| [**Verity Blount**](mayors/untaxed): taxes nobody, lays a plus of roads, lives on her starting money. | Claude Haiku 5.5 | 6,370 |
| [**Dagny Holm**](mayors/police): taxes hard, funds police in full, and posts a station on each strip. | Claude Haiku 5.5 | 2,937 |
| [**Matilde Orrin**](mayors/village): builds small round villages far apart, each with its own plant. | Claude Haiku 5.5 | 1,663 |
<!--MAYORS-->

<img src="docs/monster.webp" width="100%" alt="A monster crosses Tokyo and leaves fire and rubble">

Yes, it has the monster.

## Play

[bloodopolis.vercel.app](https://bloodopolis.vercel.app): there is nothing to install. One new city, eight scenarios, or the whole country. Take over any city, and give it back when you have had enough.

| Key | |
|---|---|
| R T P K | road, rail, power line, park |
| 1 2 3 | homes, shops, industry |
| 4 to 0 | police, fire station, stadium, coal, nuclear, seaport, airport |
| B Q | bulldozer, what is this? |
| Space, arrows, wheel | pause, move, zoom |

It speaks English and Spanish, and plays with fingers.

## Build and check

[Blood](https://github.com/anomalyco/blood) 0.0.23 in `PATH` (or `BLOOD=/path/to/blood`), clang with wasm-ld, binaryen, Python 3; for the smallest page also bun and brotli. Then `python3 -m http.server -d out` and the page is there.

| Claim | Command |
|---|---|
| the game, native and for the web | `sh build/build.sh` |
| the 25 mayors of the country | `python3 mayors/build.py mayors/*/ && python3 mayors/index.py` |
| the same state as the original after every step | `sh build/original.sh`, `python3 check/lockstep.py --years 20 cities/tokyo.cty` |
| WebAssembly does the same | `node check/wasm.mjs 10 42 cities/tokyo.cty` |
| the country does the same, and how fast | `node check/country.mjs URL 10` |
| the comparison notices planted faults | `python3 check/coverage.py 80` |
| the page can be played, on a desktop and a phone | `node check/play.mjs desktop`, `node check/play.mjs phone` |
| every picture here and the film | `sh media/make.sh WORK film pictures` |

What was compared, what was found and what is left out: [LOG.md](LOG.md).

## License and trademarks

GPL-3.0-or-later, without any warranty, with the additional terms of the original (`LICENSE`, `NOTICE`). Bloodopolis is a modified version of Micropolis, written anew in Blood; it isn't the original program. The pictures of the tiles and the scenario maps come from MicropolisCore.

Music of the film: Edvard Grieg, [*In the Hall of the Mountain King*](https://commons.wikimedia.org/wiki/File:Grieg_-_Peer_Gynt_Suite_No._1,_Op._46_-_IV._In_the_Hall_of_the_Mountain_King_(Musopen_Symphony).flac), played by the Musopen Symphony, public domain, shortened.

Bloodopolis is an independent project. **It is not affiliated with or endorsed by Electronic Arts, Micropolis GmbH or Anomaly.** Others have brought this game to the browser before, and other AI mayors govern elsewhere: [micropolisJS](https://github.com/graememcc/micropolisJS), [MicropolisCore](https://github.com/SimHacker/MicropolisCore) itself, and [Hallucinating Splines](https://hallucinatingsplines.com). BLOOM showed how small Blood can be.
