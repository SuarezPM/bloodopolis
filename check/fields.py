"""Writes the part of the state that both engines print: engine/state.blood and check/state.h, from one list."""
from pathlib import Path

HERE = Path(__file__).parent
NUMBERS = [l.split() for l in '''\
roadTotal road_total
railTotal rail_total
firePop fire_pop
resPop res_pop
comPop com_pop
indPop ind_pop
totalPop total_pop
totalPopLast total_pop_last
resZonePop res_zone_pop
comZonePop com_zone_pop
indZonePop ind_zone_pop
totalZonePop total_zone_pop
hospitalPop hospital_pop
churchPop church_pop
stadiumPop stadium_pop
policeStationPop police_station_pop
fireStationPop fire_station_pop
coalPowerPop coal_pop
nuclearPowerPop nuclear_pop
seaportPop seaport_pop
airportPop airport_pop
needHospital need_hospital
needChurch need_church
crimeAverage crime_average
pollutionAverage pollution_average
landValueAverage land_value_average
trafficAverage traffic_average
cityTime city_time
cityMonth city_month
cityYear city_year
roadFund road_fund
policeFund police_fund
fireFund fire_fund
roadValue road_value
policeValue police_value
fireValue fire_value
roadSpend road_spend
policeSpend police_spend
fireSpend fire_spend
roadEffect road_effect
policeEffect police_effect
fireEffect fire_effect
taxFund tax_fund
cityTax city_tax
cityTaxAverage tax_average
totalFunds funds
cityYes city_yes
cityPop city_pop
cityPopDelta city_pop_delta
cityAssessedValue assessed_value
cityClass city_class
cityScore city_score
cityScoreDelta city_score_delta
resValve res_valve
comValve com_valve
indValve ind_valve
crimeRamp crime_ramp
pollutionRamp pollution_ramp
cashFlow cash_flow
floodCount flood_count
simCycle sim_cycle
phaseCycle phase
poweredZoneCount powered_zones
unpoweredZoneCount unpowered_zones
nextRandom next_random
cityCenterX center_x
cityCenterY center_y
pollutionMaxX pollution_max_x
pollutionMaxY pollution_max_y
crimeMaxX crime_max_x
crimeMaxY crime_max_y
cityPopLast city_pop_last
categoryLast category_last
gameLevel level
disasterEvent disaster_event
disasterWait disaster_wait
scoreType score_type
scoreWait score_wait
powerStackPointer power_top
spriteCycle sprite_cycle
absDist abs_dist
speedCycle speed_cycle
scenario scenario'''.splitlines()]
FLAGS = [l.split() for l in '''\
resCap res_cap
comCap com_cap
indCap ind_cap
autoBudget auto_budget
autoBulldoze auto_bulldoze
enableDisasters disasters'''.splitlines()]
REALS = [l.split() for l in '''\
externalMarket external_market
roadPercent road_percent
policePercent police_percent
firePercent fire_percent'''.splitlines()]
BYTE_MAPS = [l.split() for l in '''\
powerGridMap power
populationDensityMap pop_density
trafficDensityMap traffic
pollutionDensityMap pollution
landValueMap land_value
crimeRateMap crime
terrainDensityMap terrain'''.splitlines()]
SHORT_MAPS = [l.split() for l in '''\
rateOfGrowthMap growth
fireStationMap fire_station
fireStationEffectMap fire_effect_map
policeStationMap police_station
policeStationEffectMap police_effect_map
comRateMap com_rate'''.splitlines()]
HISTORIES = [l.split() for l in '''\
resHist res_hist
comHist com_hist
indHist ind_hist
moneyHist money_hist
pollutionHist pollution_hist
crimeHist crime_hist'''.splitlines()]
SPRITE = [l.split() for l in '''\
type kind
frame frame
x x
y y
origX orig_x
origY orig_y
destX dest_x
destY dest_y
count count
soundCount sound_count
dir dir
newDir new_dir
step step
flag flag'''.splitlines()]
BLOOD_HEAD = r'''namespace bloodopolis

// The state as numbers with names, in the same order as check/reference.cpp. Made by check/fields.py.

@overflow(wrap)
fn mix(h: u64, v: i32) -> u64 { (h ^ v.to_i64().to_u64()) * 1099511628211 }

fn hash_bytes(xs: [u8]) -> u64 {
    let h: u64 = 14695981039346656037
    for x in xs { h = mix(h, x.to_i32()) }
    h
}

fn hash_shorts(xs: [i16]) -> u64 {
    let h: u64 = 14695981039346656037
    for x in xs { h = mix(h, x.to_i32()) }
    h
}

fn City.hash_map(c: City) -> u64 {
    let h: u64 = 14695981039346656037
    for x in c.map { h = mix(h, x.to_i32()) }
    h
}

/// Gives every part of the state to `see`, with its name.
@inline(never)
pub fn City.parts(c: City, mut out: std.bytes.Bytes, text: bool) -> u64 {
    let h: u64 = 14695981039346656037
'''
BLOOD_TAIL = r'''        i = s.next
    }
    h
}

@overflow(wrap)
fn part(h: u64, mut out: std.bytes.Bytes, text: bool, name: str, v: u64) -> u64 {
    if text {
        out.push_str(name)
        out.push_str(" ")
        out.push_i64(v.to_i64())
        out.push_str("\n")
    }
    (h ^ v) * 1099511628211
}
'''


def blood() -> str:
    line = '    h = part(h, mut out, text, "{}", {})\n'
    s = BLOOD_HEAD + line.format("map", "c.hash_map()")
    s += "".join(line.format(a, f"hash_bytes(c.{b})") for a, b in BYTE_MAPS)
    s += "".join(line.format(a, f"hash_shorts(c.{b})") for a, b in SHORT_MAPS + HISTORIES)
    s += "".join(line.format(a, f"c.{b}{'.to_i32()' if b == 'next_random' else ''}.to_i64().to_u64()") for a, b in NUMBERS)
    s += "".join(line.format(a, f"if c.{b} {{ 1 }} else {{ 0 }}") for a, b in FLAGS)
    s += "".join(line.format(a, f"c.{b}.to_bits().to_u64()") for a, b in REALS)
    s += '    for i in 0..10u64 { h = part(h, mut out, text, "votes", c.votes[i].to_u64()) }\n'
    s += '    for i in 0..4u64 { h = part(h, mut out, text, "problems", c.problems[i].to_u64()) }\n'
    s += "    let i = c.sprite_list\n    while i > 0 {\n        let s = c.sprites[(i - 1).to_u64()]\n"
    s += "".join("    " + line.format(f"sprite.{a}", f"s.{b}.to_i64().to_u64()") for a, b in SPRITE)
    return s + BLOOD_TAIL


def cpp() -> str:
    s = '  part("map", bytes(m.mapBase, WORLD_W * WORLD_H));\n'
    s += "".join(f'  part("{a}", bytes(m.{a}.getBase(), m.{a}.getTotalByteSize()));\n' for a, _ in BYTE_MAPS)
    s += "".join(f'  part("{a}", bytes(m.{a}.getBase(), m.{a}.getTotalByteSize() / 2));\n' for a, _ in SHORT_MAPS)
    s += "".join(f'  part("{a}", bytes(m.{a}, HISTORY_LENGTH / 2));\n' for a, _ in HISTORIES)
    s += "".join(f'  part("{a}", (int64_t)(int32_t)m.{a});\n' for a, _ in NUMBERS + FLAGS)
    s += "".join(f'  part("{a}", bits(m.{a}));\n' for a, _ in REALS)
    s += '  for (int i = 0; i < 10; i++) part("votes", m.problemVotes[i]);\n  for (int i = 0; i < 4; i++) part("problems", m.problemOrder[i]);\n'
    s += "  for (SimSprite *s = m.spriteList; s; s = s->next) {\n" + "".join(f'    part("sprite.{a}", s->{a});\n' for a, _ in SPRITE) + "  }\n"
    return s


if __name__ == "__main__":
    (HERE.parent / "engine/state.blood").write_text(blood())
    (HERE / "state.h").write_text(cpp())
