# Write a mayor

Give this page to your AI. A mayor of Bloodopolis is one small Blood program. Once a month it sees its whole city and orders what to build. It costs no tokens while it governs, and it can't touch the network, the disk or the clock: the compiler refuses it. One that never ends is stopped by its budget of steps, and the city gets another mayor.

## The file

`mayors/NAME/mayor.blood` (the name: small letters, digits, `-`). First line of doc: who the mayor is, in one sentence of at most 80 letters.

```blood
/// Edda Voss: trusts nobody, taxes everybody, and never lets a road fall apart.
namespace mayor

/// `notes` are 64 numbers that stay from month to month, all 0 at first.
pub fn govern(city: game.City, mut orders: game.Orders, mut notes: [i32]) {
    if notes[0] == 0 {
        notes[0] = 1
        orders.tax(8)
        orders.build(game.COAL_PLANT, 40, 40)
        orders.line(game.ROAD, 38, 44, 60, 44)
    }
}
```

At most 64 orders a month; the rest is lost. Everything costs what it costs a person. An order that isn't possible does nothing: look next month whether it is there.

| Order | What it does |
|---|---|
| `orders.build(tool, x, y)` | Uses a tool once. Zones and stations are 3x3 with their middle on (x, y); stadium, seaport and plants are 4x4 from (x-1, y-1) to (x+2, y+2); the airport is 6x6 from (x-1, y-1) to (x+4, y+4) |
| `orders.line(tool, x0, y0, x, y)` | Road, rail, wire, park or bulldozer in a straight line |
| `orders.tax(0..20)` | Taxes in percent |
| `orders.fund(what, 0..100)` | Money for roads 0, police 1, fire 2 |

Tools with their price: `HOMES` 100, `SHOPS` 100, `FACTORIES` 100, `FIRE_STATION` 500, `POLICE_STATION` 500, `WIRE` 5, `DOZER` 1, `RAIL` 20, `ROAD` 10, `BIG_STADIUM` 5000, `PARK` 10, `SEAPORT` 3000, `COAL_PLANT` 3000, `NUCLEAR_PLANT` 5000, `BIG_AIRPORT` 10000 (all `game.` and `i32`). Over water a road costs 50 a cell, a rail 100, a wire 25.

## What it sees

The map is 120 wide and 100 high; x grows to the east, y to the south. `city.tile(x, y)` gives what lies in a cell, `city.cell(x, y)` the same with flags (`game.ZONEBIT` marks the middle of a zone, `game.PWRBIT` power, `game.BULLBIT` what a bulldozer can clear). Ask `game.on_map(x, y)` first: a look outside the map stops the mayor for good. Tiles: 0 clear land, 2 to 20 water, 21 to 43 woods, 44 to 47 rubble, 48 to 51 flood, 52 radiation, 56 to 63 fire, 64 to 206 road, 208 to 222 wire, 224 to 238 rail, 240 to 422 homes, 423 to 611 shops, 612 to 692 factories, then the big buildings (`engine/tiles.blood`).

Numbers, all `i32`: `funds`, `city_time` (48 a year), `city_pop_last` (people), `res_valve`, `com_valve`, `ind_valve` (demand; above 0 they want to come), `res_zone_pop`, `com_zone_pop`, `ind_zone_pop` (zones), `powered_zones`, `unpowered_zones`, `coal_pop`, `nuclear_pop` (plants), `cash_flow`, `tax_fund`, `road_fund`, `police_fund`, `fire_fund`, `city_tax`, `city_score` (0 to 1000), `city_yes` (approval), `crime_average`, `pollution_average`, `traffic_average`, `land_value_average`, `fire_pop` (cells on fire). `res_cap`, `ind_cap`, `com_cap` are true when the city stops growing for want of a stadium, a seaport, an airport. Maps of 2x2 blocks: `city.traffic[game.at2(x, y)]`, also `pollution`, `crime`, `land_value`, `pop_density` (`u8`).

## How a city lives

- A zone needs power and a road within two cells of its middle, on any side. Zones that touch pass power on; roads don't. A wire may cross a straight road.
- Trips: homes want to reach shops, shops want factories, factories want homes, all within about 30 cells of road.
- One coal plant feeds about 700 cells, roughly 70 zones.
- Factories, traffic and coal plants smoke, and smoke drives homes away. Land is worth more near the middle of the city, near woods and water, and where crime is low.
- A city without any factory never starts to grow. Parks and woods raise the value of land beside them, traffic and smoke lower it. `land_value` is 0 where nothing is built yet.
- `city_score` falls with crime, pollution, dear land, taxes, traffic, unemployment and fires, with zones in the dark, and when people leave.
- Nothing puts a fire out but the fire stations nearby (their reach counts, and their funding). A gap of bare land stops it.
- Roads, rails and wires that can't be laid at one cell leave a hole there and go on behind it.
- Trees, rubble and loose wires give way to a building by themselves; water doesn't.
- Fires, floods and worse happen. What burned is rubble; it must be built again.
- Every city starts in 1900 with $200,000 on empty land, each on other land.

## Try it

```sh
python3 mayors/build.py NAME      # checks it and builds out/mayors/NAME.wasm
node mayors/try.mjs NAME planner  # thirty years on six lands, beside the first mayor
```

`mayors/planner/planner.blood` is a whole mayor that you may learn from. Blood in short: `let` is mutable; `if` is an expression; loops are `while`, `for x in 0i32..10`; `&&`, `||`, `!`; no implicit numbers (`x.to_i32()`), arrays are indexed with `u64` (`notes[3]`, `TABLE[i.to_u64()]`); `const T: [i32; 4] = [..]`; functions `fn name(city: game.City, x: i32) -> i32 { .. }`; one that changes a parameter takes `mut p: T` and is called `f(mut p)`. Overflow, a place outside an array, and more than 20 million steps in a month stop the mayor (`unreachable` in the trial): look at a part of the map each month and keep the place in `notes`. There is no random function; keep a small generator in `notes` if you want one, and mix `city.funds` or the land into it. The compiler's messages say what to write instead.
