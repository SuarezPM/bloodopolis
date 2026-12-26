import { AT, SIZE, SPRITE, SPRITE_SIZE } from '../out/layout.mjs'
/* global ART, WASM */

// The engine

const bytes = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 255)
const MODULE = new WebAssembly.Module(bytes(WASM)), E = new WebAssembly.Instance(MODULE).exports
E.__wasm_call_ctors?.()
const alloc = (n) => E.blood_alloc(n, 16) >>> 0
const FILE = 27120
const C = alloc(SIZE), GHOST = alloc(SIZE), BUFFER = alloc(FILE)
const view = (T, at, n) => new T(E.memory.buffer, at, n)
const get = (f, c = C) => view(Int32Array, c + AT[f], 1)[0]
const set = (f, v) => (view(Int32Array, C + AT[f], 1)[0] = v)
const flag = (f, v) => (v === undefined ? view(Uint8Array, C + AT[f], 1)[0] : (view(Uint8Array, C + AT[f], 1)[0] = v))
const map = (c = C) => view(Uint16Array, c + AT.map, 12000)
const zero = (c) => { view(Uint8Array, c, SIZE).fill(0); E.city_start(c, (Math.random() * 2 ** 31) | 0) }
const W = 120, H = 100
const on = (x, y) => x >= 0 && x < W && y >= 0 && y < H

// Words

const ES = /^es/.test(navigator.language)
document.documentElement.lang = ES ? 'es' : 'en'
const L = (en, es) => (ES ? es : en)
const list = (en, es) => L(en, es).split('|')
const MESSAGES = list(
  '|More homes needed.|More shops needed.|More industry needed.|More roads needed.|More rails needed.|Build a power plant.|People want a stadium.|Industry needs a seaport.|Business needs an airport.|Pollution is very high.|Crime is very high.|Traffic jams everywhere.|People want a fire station.|People want a police station.|Blackouts! Look at the power map.|People are upset: taxes are too high.|Roads fall apart without money.|Fire stations need money.|Police stations need money.|Fire!|A monster is coming!|Tornado!|Earthquake!|A plane has crashed!|A ship has sunk!|A train has crashed!|A helicopter has crashed!|Many people have no work.|The city is broke!|Bombs are falling!|More parks needed.|Explosion!|Not enough money for that.|Clear the ground first.|2,000 people: now a town!|10,000 people: now a city!|50,000 people: now a capital!|100,000 people: now a metropolis!|500,000 people: now a megalopolis!|Brownouts: build another power plant.|Heavy traffic here.|Flood!|Nuclear meltdown!|Riots in the streets!|A new city begins.|City loaded.|You did it! The city gives you its key.|You failed. The council sends you home.',
  '|Hacen falta viviendas.|Hacen falta comercios.|Hacen falta industrias.|Hacen falta carreteras.|Hacen falta vías de tren.|Construye una central eléctrica.|La gente quiere un estadio.|La industria necesita un puerto.|Los negocios necesitan un aeropuerto.|Hay mucha contaminación.|Hay mucho crimen.|Atascos por todas partes.|La gente quiere bomberos.|La gente quiere policía.|¡Apagones! Mira el mapa eléctrico.|La gente está harta: impuestos muy altos.|Sin dinero, las carreteras se deshacen.|Los bomberos necesitan dinero.|La policía necesita dinero.|¡Fuego!|¡Viene un monstruo!|¡Tornado!|¡Terremoto!|¡Se ha estrellado un avión!|¡Se ha hundido un barco!|¡Ha descarrilado un tren!|¡Se ha estrellado un helicóptero!|Mucha gente sin trabajo.|¡La ciudad está en quiebra!|¡Caen bombas!|Hacen falta parques.|¡Explosión!|No hay dinero para eso.|Despeja antes el terreno.|2.000 habitantes: ¡ya es un pueblo!|10.000 habitantes: ¡ya es una ciudad!|50.000 habitantes: ¡ya es una capital!|100.000 habitantes: ¡ya es una metrópolis!|500.000 habitantes: ¡ya es una megalópolis!|Falta energía: construye otra central.|Tráfico denso aquí.|¡Inundación!|¡Accidente nuclear!|¡Disturbios en las calles!|Empieza una ciudad nueva.|Ciudad cargada.|¡Lo lograste! La ciudad te entrega su llave.|Has fracasado. El consejo te despide.')
const MONTHS = list('Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec', 'ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic')
const CLASSES = list('Village|Town|City|Capital|Metropolis|Megalopolis', 'Aldea|Pueblo|Ciudad|Capital|Metrópolis|Megalópolis')
const PROBLEMS = list('Crime|Pollution|Housing costs|Taxes|Traffic|Unemployment|Fires', 'Crimen|Contaminación|Precio de la vivienda|Impuestos|Tráfico|Desempleo|Incendios')
const LEVELS = list('Easy|Medium|Hard', 'Fácil|Media|Difícil')
const DISASTERS = list('Fire|Flood|Tornado|Earthquake|Monster|Nuclear meltdown', 'Fuego|Inundación|Tornado|Terremoto|Monstruo|Accidente nuclear')
const GROUND = list('Clear land|Water|Trees|Rubble|Flood|Radioactive waste|Fire|Road|Power line|Rail|Homes|Shops|Industry|Seaport|Airport|Coal power plant|Fire station|Police station|Stadium|Nuclear power plant|Drawbridge|Radar|Fountain|Industry|Stadium|Drawbridge|Nuclear power plant|Church',
  'Terreno libre|Agua|Árboles|Escombros|Inundación|Residuos radiactivos|Fuego|Carretera|Línea eléctrica|Vía de tren|Viviendas|Comercios|Industria|Puerto|Aeropuerto|Central de carbón|Bomberos|Policía|Estadio|Central nuclear|Puente levadizo|Radar|Fuente|Industria|Estadio|Puente levadizo|Central nuclear|Iglesia')
const GROUND_FROM = [0, 2, 21, 44, 48, 52, 56, 64, 208, 224, 240, 423, 612, 693, 709, 745, 761, 770, 779, 811, 828, 832, 840, 844, 932, 948, 952, 956]
const number = (n) => n.toLocaleString(ES ? 'es' : 'en')
const money = (n) => (n < 0 ? '−$' : '$') + number(Math.abs(n))

const SCENARIOS = [
  ['Dullsville', 1900, L('Nothing ever happens here. Make it a metropolis in 30 years.', 'Aquí nunca pasa nada. Hazla metrópolis en 30 años.')],
  ['San Francisco', 1906, L('The great earthquake. Rebuild to a metropolis in 5 years.', 'El gran terremoto. Reconstruye hasta metrópolis en 5 años.')],
  ['Hamburg', 1944, L('The bombing. Rebuild to a metropolis in 5 years.', 'El bombardeo. Reconstruye hasta metrópolis en 5 años.')],
  ['Bern', 1965, L('Traffic chokes the city. Clear the roads in 10 years.', 'El tráfico ahoga la ciudad. Despéjalo en 10 años.')],
  ['Tokyo', 1957, L('A monster smells the pollution. Win the people back in 5 years.', 'Un monstruo huele la contaminación. Recupera a la gente en 5 años.')],
  ['Detroit', 1972, L('Crime rules the streets. Bring it down in 10 years.', 'El crimen manda en las calles. Redúcelo en 10 años.')],
  ['Boston', 2010, L('The reactor melts down. Win the people back in 5 years.', 'El reactor se funde. Recupera a la gente en 5 años.')],
  ['Rio de Janeiro', 2047, L('The sea is rising. Keep the city standing for 10 years.', 'El mar sube. Mantén la ciudad en pie 10 años.')],
]
const SCENARIO_FILES = 'dullsville san_francisco hamburg bern tokyo detroit boston rio_de_janeiro'.split(' ')

// Pictures: the letters of ART are the 14 colours and the empty point

const COLORS = 'cc7f663f3f3f7f7f7f6666e600000000e600bfbfbf007f00997f4cffffff0000e6ffff00ff0000ff7f00'.match(/../g).map((h) => parseInt(h, 16))
const TILES = 956
const KINDS = [0, [32, 5], [32, 8], [48, 11], [48, 8], [48, 16], [48, 3], [48, 6]] // size and frames of each sprite
const paint = (out, i, letter) => {
  const c = letter * 3
  if (letter < 14) { out[i] = COLORS[c]; out[i + 1] = COLORS[c + 1]; out[i + 2] = COLORS[c + 2]; out[i + 3] = 255 }
}
const $ = (id) => document.getElementById(id)
const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
const average = new Uint32Array(1024), tiles = sheet(512, 512), figures = sheet(768, 336), shadows = sheet(768, 336)
{
  const g = tiles.getContext('2d'), im = g.createImageData(512, 512), k = figures.getContext('2d'), fm = k.createImageData(768, 336)
  let n = 0
  for (let t = 0; t < TILES; t++) {
    const sum = [0, 0, 0]
    for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) {
      const i = (((t >> 5) * 16 + y) * 512 + (t & 31) * 16 + x) * 4
      paint(im.data, i, ART.charCodeAt(n++) - 97)
      for (let c = 0; c < 3; c++) sum[c] += im.data[i + c]
    }
    average[t] = 0xff000000 | (sum[2] >> 8) << 16 | (sum[1] >> 8) << 8 | sum[0] >> 8
  }
  for (let t = TILES; t < 1024; t++) average[t] = average[414 + (t - TILES) % 9]
  for (let i = 1; i < 8; i++) for (let f = 0; f < KINDS[i][1]; f++)
    for (let x = 0; x < KINDS[i][0]; x++) for (let y = 0; y < KINDS[i][0]; y++) paint(fm.data, (((i - 1) * 48 + y) * 768 + f * 48 + x) * 4, ART.charCodeAt(n++) - 97)
  g.putImageData(im, 0, 0); k.putImageData(fm, 0, 0)
  const d = shadows.getContext('2d')
  d.drawImage(figures, 0, 0); d.globalCompositeOperation = 'source-in'; d.fillStyle = '#0005'; d.fillRect(0, 0, 768, 336)
}

// The whole city lies painted in `town`, 16 points to a cell; only the cells that change are painted again

const text = (id, s) => { if ($(id).textContent !== s) $(id).textContent = s }
const canvas = $('view'), pen = canvas.getContext('2d', { alpha: false })
const town = sheet(W * 16, H * 16), brush = town.getContext('2d', { alpha: false }), shown = new Int16Array(W * H).fill(-1)
const look = (v, blink) => {
  const t = v & 1023
  return blink && (v & 0x8400) === 0x400 ? 827 : t < TILES ? t : 414 + (t - TILES) % 9 // a zone without power flashes
}
const put = (g, t, x, y) => {
  if (!started && g === brush && t > 1 && t < 240) return g.drawImage(coast, (t & 31) * 16, (t >> 5) * 16 + (t < 21 && foot(x, y) ? 128 : 0), 16, 16, x * 16, y * 16, 16, 16)
  g.drawImage(tiles, (t & 31) * 16, (t >> 5) * 16, 16, 16, x * 16, y * 16, 16, 16)
}
// before a game begins the sea is the red of the page, and dark at the foot of the land
const coast = sheet(512, 256), dry = (v) => (v & 1023) < 2 || (v & 1023) > 20
const foot = (x, y) => { const m = map(), i = x * H + y; return y > 2 && y < 97 && !dry(m[i + 1]) && (dry(m[i - 1]) || ((m[i] & 1023) < 5 && dry(m[i - 2]))) }
{
  const g = coast.getContext('2d')
  for (const [y, c] of [[0, [198, 19, 14]], [128, [26, 18, 16]]]) {
    g.drawImage(tiles, 0, 0, 512, 128, 0, y, 512, 128)
    const im = g.getImageData(0, y, 512, 128), d = im.data
    for (let i = 0; i < d.length; i += 4) if (d[i + 2] === 230 && d[i] === d[i + 1]) d.set(c, i) // both blues
    g.putImageData(im, 0, y)
  }
}
const paintTown = (blink) => {
  const m = map()
  for (let i = 0; i < 12000; i++) {
    const t = look(m[i], blink)
    if (t !== shown[i]) { shown[i] = t; put(brush, t, i / H | 0, i % H) }
  }
}

// Layers: name, field, size of a block, number type, factor

const LAYERS = [[L('Map', 'Mapa')], [L('Traffic', 'Tráfico'), 'traffic', 2], [L('Pollution', 'Contaminación'), 'pollution', 2, 1.6], [L('Crime', 'Crimen'), 'crime', 2, 1.2],
  [L('Population', 'Población'), 'pop_density', 2, 1.4], [L('Losing people', 'Se vacía'), 'growth', 8, -2.5], [L('Growing', 'Crece'), 'growth', 8, 2.5], [L('Land value', 'Valor del suelo'), 'land_value', 2, 1.2],
  [L('Police', 'Policía'), 'police_effect_map', 8, .25], [L('Power', 'Electricidad'), 'power', 1, 255], [L('Fire stations', 'Bomberos'), 'fire_effect_map', 8, .25]]
let layer = 0
const veil = sheet(120, 100)
const heat = (v) => (layer < 6 ? [255 - v * .1, 230 - v * .85, 50 - v * .1] : [50 + v * .1, 90 + v * .65, 255 - v * .5])
const paintVeil = () => {
  const [, field, block, factor = 1] = LAYERS[layer]
  if (!field) return
  const h = Math.ceil(H / block), w = Math.ceil(W / block), from = view(block > 2 ? Int16Array : Uint8Array, C + AT[field], w * h), m = map()
  veil.width = w; veil.height = h
  const g = veil.getContext('2d'), im = g.createImageData(w, h)
  for (let i = 0; i < w * h; i++) {
    const v = Math.max(0, Math.min(255, from[i] * factor)), o = ((i % h) * w + (i / h | 0)) * 4
    if (field === 'power') { if (m[i] & 0x4000) im.data.set(v ? [255, 225, 77, 200] : [255, 60, 45, 200], o) } else { im.data.set(heat(v), o); im.data[o + 3] = Math.min(215, v * 4) }
  }
  g.putImageData(im, 0, 0)
}

// Where we look: the middle in cells, and points of the screen for a cell

const eye = { x: 60, y: 50, z: 24, tx: 60, ty: 50, tz: 24 }
let ratio = 1, shake = 0
const least = () => (realm ? Math.min(innerWidth / (COLS * GX), innerHeight / (ROWS * GY)) : Math.min(innerWidth / 130, innerHeight / 110, 8))
const limit = () => {
  const [x, y, w, h] = realm ? [-realm.x, -realm.y, COLS * GX, ROWS * GY] : [0, 0, W, H]
  eye.tz = Math.max(least(), Math.min(96, eye.tz)); eye.tx = Math.max(x, Math.min(x + w, eye.tx)); eye.ty = Math.max(y, Math.min(y + h, eye.ty))
}
const cellAt = (px, py, e = eye) => [e.x + (px - innerWidth / 2) / e.z, e.y + (py - innerHeight / 2) / e.z]
const zoomAt = (px, py, f) => {
  const z = eye.tz; eye.tz *= f; limit()
  const k = 1 / z - 1 / eye.tz
  eye.tx += (px - innerWidth / 2) * k; eye.ty += (py - innerHeight / 2) * k; limit()
}
const lookAt = (x, y, z) => { eye.tx = x; eye.ty = y; if (z) eye.tz = z; limit() }

// The country: a thousand cities, each with the whole engine and a mayor. Workers own them; the page keeps pictures.
// Places count in cells. The city that is governed here lies at (0, 0), and the country's corner at (-realm.x, -realm.y).

const COLS = 44, ROWS = 36, GX = 124, GY = 104, CITIES = 1000
let realm = null, byMayor = true
const laborer = () => {
  const S = 64 // ticks in a month
  let E, AT, SIZE, ORDERS, average, hired = [], fired = [], seen = new Set(), turn = 0, until = 0
  const cities = new Map(), view = (T, at, n) => new T(E.memory.buffer, at, n)
  const hire = (module) => { // a mayor from outside has a memory of its own, and gets nothing but a copy of the city
    const e = new WebAssembly.Instance(module).exports, a = (n) => { const p = e.blood_alloc(n, 16) >>> 0; new Uint8Array(e.memory.buffer, p, n).fill(0); return p }
    e.__wasm_call_ctors?.()
    return { module, e, city: a(SIZE), orders: a(1540), notes: a(256) }
  }
  const govern = (q) => {
    const m = hired[q.mayor]
    if (!m) return E.city_govern(q.c, ORDERS, q.c + SIZE, 64)
    try {
      const mem = () => new Uint8Array(m.e.memory.buffer)
      mem().set(view(Uint8Array, q.c, SIZE), m.city); mem().set(view(Uint8Array, q.c + SIZE, 256), m.notes); mem().fill(0, m.orders, m.orders + 4)
      m.e.mayor(m.city, m.orders, m.notes, 64)
      view(Uint8Array, ORDERS, 1540).set(mem().subarray(m.orders, m.orders + 1540)); view(Uint8Array, q.c + SIZE, 256).set(mem().subarray(m.notes, m.notes + 256))
      E.city_obey(q.c, ORDERS)
    } catch { // out of steps, or it broke a rule: the first mayor takes the city
      fired.push(q.id); try { hired[q.mayor] = hire(m.module) } catch { hired[q.mayor] = null } q.mayor = -1; view(Uint8Array, q.c + SIZE, 256).fill(0)
    }
  }
  const make = (id, seed, mayor, state) => {
    const c = E.blood_alloc(SIZE + 256, 16) >>> 0
    view(Uint8Array, c, SIZE + 256).fill(0)
    if (state) view(Uint8Array, c, SIZE + 256).set(state)
    else { E.city_start(c, seed); E.city_generate(c, seed, 0); view(Int32Array, c + AT.funds, 1)[0] = 200000 }
    cities.set(id, { id, c, mayor, at: 0 })
  }
  const run = (q, until) => {
    while (q.at < until) {
      if (q.at % S === 0) govern(q)
      const n = Math.min(until, (q.at / S | 0) * S + S) - q.at
      E.city_run(q.c, n, 4); q.at += n
    }
  }
  const small = (q, out, o) => { // half a point for a cell
    const m = view(Uint16Array, q.c + AT.map, 12000)
    for (let y = 0; y < 50; y++) for (let x = 0; x < 60; x++) {
      const i = x * 200 + y * 2, a = average[m[i] & 1023], b = average[m[i + 101] & 1023]
      out[o + y * 60 + x] = ((a >>> 1 & 0x7f7f7f) + (b >>> 1 & 0x7f7f7f)) | 0xff000000
    }
  }
  const near = (q) => {
    const at = q.c + AT.sprites, list = [], n = view(Int32Array, q.c + AT.sprite_list, 1)[0]
    for (let i = n, k = 0; i > 0 && k < 50; k++) { const s = view(Int32Array, at + (i - 1) * 60, 15); if (s[2] > 0) list.push(s[1], s[2], s[3], s[4]); i = s[0] }
    return { id: q.id, map: view(Uint16Array, q.c + AT.map, 12000).slice(), sprites: list }
  }
  onmessage = ({ data: d }) => {
    if (d.module) {
      ({ AT, SIZE, average } = d); E = new WebAssembly.Instance(d.module).exports; E.__wasm_call_ctors?.(); ORDERS = E.blood_alloc(4 + 64 * 24, 16) >>> 0
      hired = d.mayors.map((m) => { try { return m && hire(m) } catch { return null } }) // null: another worker has it, or there is no memory left
      for (const [id, seed, mayor] of d.cities) make(id, seed, mayor)
    } else if (d.take !== undefined) { // the visitor governs it now
      const q = cities.get(d.take); cities.delete(d.take); run(q, until); postMessage({ taken: d.take, state: view(Uint8Array, q.c, SIZE + 256).slice() }); E.blood_free(q.c, SIZE + 256); return
    } else if (d.give !== undefined) { make(d.give, 0, d.mayor, d.state); cities.get(d.give).at = d.at; return }
    if (d.seen) seen = new Set(d.seen)
    until = d.until || until
    const all = [...cities.values()], t = performance.now()
    for (const q of all) if (until - q.at >= 16 || seen.has(q.id)) run(q, until)
    const count = Math.min(all.length, d.module ? all.length : Math.ceil(all.length / 12)), ids = [], small32 = new Uint32Array(count * 3000)
    for (let i = 0; i < count; i++) { const q = all[turn++ % all.length]; small(q, small32, i * 3000); ids.push(q.id) }
    const people = new Int32Array(all.length * 2)
    all.forEach((q, i) => { people[i * 2] = q.id; people[i * 2 + 1] = view(Int32Array, q.c + AT.city_pop_last, 1)[0] })
    const maps = all.filter((q) => seen.has(q.id)).map(near)
    const out = fired; fired = []
    postMessage({ until, fired: out, ids, small: small32, people, maps, ms: performance.now() - t }, [small32.buffer, people.buffer, ...maps.map((m) => m.map.buffer)])
  }
}
const nameOf = (seed) => {
  const pick = (l, k) => l[(Math.imul(seed + 7, 2654435761 + k * 88) >>> 8) % l.length]
  return pick('San |Santa |Port |New |Old |Villa |Fort |Lake ||||||||||||'.split('|'), 1) + pick('Al|Bel|Cor|Dun|El|Fal|Gran|Har|Ib|Jun|Kor|Lor|Mar|Nor|Or|Pal|Quin|Ros|Sol|Tor|Ul|Ver|Wes|Yor|Zar'.split('|'), 2) + pick('a|e|i|o|en|an|er|in|or|ar'.split('|'), 3) + pick('ville|ton|burg|dale|mar|polis|ria|nia|do|bay|field|stad|ra|sa|lin|ca'.split('|'), 4)
}
// The mayors: who they are, and the module of each. Without the files the first mayor governs everywhere.
let mayors = null, guest = null
const loadMayors = async () => {
  if (!mayors) try {
    const list = await (await fetch('mayors/index.json')).json()
    mayors = await Promise.all(list.map(async (m) => ({ ...m, module: await WebAssembly.compile(await (await fetch(`mayors/${m.id}.wasm`)).arrayBuffer()) })))
  } catch { mayors = [] }
  return guest ? [guest, ...mayors] : mayors
}
/** A file from outside: it may import nothing, and has to survive five years of trial in a worker that is ended if it hangs. */
const interview = async (file) => {
  const module = await WebAssembly.compile(await file.arrayBuffer())
  if (WebAssembly.Module.imports(module).length || !WebAssembly.Module.exports(module).some((e) => e.name === 'mayor')) throw 0
  const url = URL.createObjectURL(new Blob([`(${laborer})()`], { type: 'text/javascript' })), w = new Worker(url)
  const passed = await new Promise((done) => {
    setTimeout(() => done(false), 8000); w.onerror = () => done(false); let first = true
    w.onmessage = ({ data }) => { if (first) { first = false; w.postMessage({ until: 3840 }) } else done(!data.fired.length) }
    w.postMessage({ module: MODULE, AT, SIZE, average, mayors: [module], cities: [[0, 7919, 0], [1, 15838, 0]] })
  })
  w.terminate(); URL.revokeObjectURL(url)
  if (!passed) throw 0
  guest = { id: 'guest', name: file.name.replace(/\.wasm$/, ''), who: L('Your mayor', 'Tu alcalde'), by: L('you', 'ti'), module }
}
const openCountry = async () => {
  const staff = await loadMayors()
  // the shape of the land: the thousand places where three waves lie highest
  const spots = [], key = Math.random() * 9
  for (let i = 0; i < COLS * ROWS; i++) {
    const x = i % COLS, y = i / COLS | 0, u = x / COLS * 2 - 1 + 1 / COLS, v = y / ROWS * 2 - 1 + 1 / ROWS
    spots.push([1.2 - u * u - v * v + .35 * Math.sin(u * 4 + key) * Math.cos(v * 5 - key) + .2 * Math.sin(u * 9 - v * 7 + key * 2), x, y])
  }
  spots.sort((a, b) => b[0] - a[0])
  const cities = spots.slice(0, CITIES).map(([, x, y], id) => { const seed = (Math.random() * 2 ** 31) | 0; return { id, x: x * GX + 2, y: y * GY + 2, seed, name: nameOf(seed), people: 0, mayor: -1 } })
  if (staff.length) cities.forEach((c, i) => { const g = guest ? 1 : 0; c.mayor = g && (i % 10 === 0 || staff.length === 1) ? 0 : g + (Math.random() * (staff.length - g) | 0) })
  const n = Math.max(1, Math.min(6, (navigator.hardwareConcurrency || 4) - 2)), code = URL.createObjectURL(new Blob([`(${laborer})()`], { type: 'text/javascript' }))
  const face = sheet(COLS * 62, ROWS * 52), g = face.getContext('2d')
  g.fillStyle = '#6666e6'; g.fillRect(0, 0, face.width, face.height); g.fillStyle = '#cc7f66'
  for (const c of cities) g.fillRect(c.x / 2 - 3, c.y / 2 - 3, 66, 56)
  // all cities of a mayor lie with one worker: every module needs a large piece of the browser's address space
  for (const c of cities) c.worker = (c.mayor < 0 ? c.id : c.mayor) % n
  realm = { cities, staff, face, g, x: 0, y: 0, own: null, until: 0, owed: 0, open: n, near: new Map(), seen: '', workers: [] }
  const stamp = sheet(60, 50), ink = stamp.getContext('2d')
  realm.show = (c, im) => { ink.putImageData(im, 0, 0); g.drawImage(stamp, c.x / 2 - 1, c.y / 2 - 1, 62, 52) } // a little larger, so that neighbours touch
  for (let i = 0; i < n; i++) {
    const w = new Worker(code)
    w.ready = false
    w.onmessage = ({ data: d }) => {
      if (!realm) return
      if (d.taken !== undefined) return realm.taken(d)
      w.ready = true; w.ms = d.ms
      for (const id of d.fired) { const m = staff[cities[id].mayor]; cities[id].mayor = -1; if (m) { m.fired = (m.fired || 0) + 1; say(L(`${m.name} gave up in ${cities[id].name}.`, `${m.name} abandona ${cities[id].name}.`)) } }
      d.ids.forEach((id, k) => { const c = cities[id]; if (c !== realm.own) realm.show(c, new ImageData(new Uint8ClampedArray(d.small.buffer, k * 12000, 12000), 60, 50)) })
      for (let k = 0; k < d.people.length; k += 2) cities[d.people[k]].people = d.people[k + 1]
      for (const m of d.maps) { const o = realm.near.get(m.id) || { shown: null }; realm.near.set(m.id, Object.assign(o, m, { fresh: true })) }
    }
    w.postMessage({ module: MODULE, AT, SIZE, average, cities: cities.filter((c) => c.worker === i).map((c) => [c.id, c.seed, c.mayor]), mayors: staff.map((m, k) => (k % n === i ? m.module : null)) })
    realm.workers.push(w)
  }
}
const closeCountry = () => { realm?.workers.forEach((w) => w.terminate()); realm = null }
/** Gives the workers more time when all have used up what they had, so that no part of the country runs ahead. */
const govern = (dt) => {
  if (speed && $('panel').hidden) realm.owed = Math.min(64, realm.owed + dt * SPEEDS[speed])
  const [x0, y0] = cellAt(0, 0), [x1, y1] = cellAt(innerWidth, innerHeight)
  const seen = eye.z < 1 ? [] : realm.cities.filter((c) => c !== realm.own && c.x - realm.x < x1 && c.x - realm.x + W > x0 && c.y - realm.y < y1 && c.y - realm.y + H > y0).map((c) => c.id)
  const key = seen.join(), look = key !== realm.seen
  if (!realm.workers.every((w) => w.ready) || (realm.owed < 1 && !look)) return
  if (look) { realm.seen = key; for (const id of realm.near.keys()) if (!seen.includes(id)) realm.near.delete(id) }
  const n = Math.floor(realm.owed)
  realm.owed -= n; realm.until += n
  for (const w of realm.workers) { w.ready = false; w.postMessage({ until: realm.until, seen }) }
}
const pictures = [] // full paintings of the few cities that are near
const drawCountry = (k) => {
  pen.imageSmoothingEnabled = true; pen.drawImage(realm.face, -realm.x * 16, -realm.y * 16, COLS * GX * 16, ROWS * GY * 16)
  if (eye.z < 1) {
    const size = 13 / eye.z * 16
    pen.font = `700 ${size}px system-ui`; pen.textAlign = 'center'; pen.lineJoin = 'round'; pen.lineWidth = size / 4; pen.strokeStyle = '#12141dcc'; pen.fillStyle = '#fff'
    const done = []
    for (const c of realm.best || []) {
      const x = (c.x - realm.x + 60) * 16, y = (c.y - realm.y + 50) * 16
      if (done.length > 13 || done.some(([a, b]) => Math.abs(a - x) < size * 7 && Math.abs(b - y) < size * 2)) continue
      done.push([x, y]); pen.fillRect(x - size / 4, y - size / 4, size / 2, size / 2); pen.strokeText(c.name, x, y - size * .5); pen.fillText(c.name, x, y - size * .5)
    }
    return
  }
  let ration = 2500
  for (const [id, c] of realm.near) {
    const o = realm.cities[id], x = (o.x - realm.x) * 16, y = (o.y - realm.y) * 16
    const close = eye.z >= 5
    if (c.fresh || !c.mid) {
      if (!close || !c.mid) {
        c.mid ||= sheet(W, H)
        const h = c.mid.getContext('2d'), im = h.createImageData(W, H), px = new Uint32Array(im.data.buffer)
        for (let i = 0; i < 12000; i++) px[i % H * W + (i / H | 0)] = average[c.map[i] & 1023]
        h.putImageData(im, 0, 0)
      }
      c.fresh = false; c.todo = 0
    }
    if (close && !c.big) {
      c.big = pictures.find((p) => !realm.near.has(p.id) || realm.near.get(p.id).big !== p) || (pictures.push({ paper: sheet(W * 16, H * 16), shown: new Int16Array(12000) }), pictures.at(-1))
      c.big.id = id; c.big.shown.fill(-1); c.todo = 0; c.whole = false
    }
    if (close && c.todo < 12000) { // a part of the cells for each picture, so that the zoom never waits
      const h = c.big.paper.getContext('2d')
      let i = c.todo
      for (; i < 12000 && ration > 0; i++) { const t = look(c.map[i], false); if (t !== c.big.shown[i]) { c.big.shown[i] = t; put(h, t, i / H | 0, i % H); ration-- } }
      c.todo = i; if (i === 12000) c.whole = true
    }
    if (!close || !c.whole) { pen.imageSmoothingEnabled = eye.z < 2; pen.drawImage(c.mid, x, y, W * 16, H * 16); continue }
    pen.imageSmoothingEnabled = k < 1; pen.drawImage(c.big.paper, x, y)
    for (let i = 0; i < c.sprites.length; i += 4) {
      const [kind, frame, sx, sy] = c.sprites.slice(i, i + 4), big = KINDS[kind][0], [ox, oy] = OFFSET[kind]
      pen.drawImage(figures, (Math.min(frame, KINDS[kind][1]) - 1) * 48, (kind - 1) * 48, big, big, x + sx + ox, y + sy + oy, big, big)
    }
  }
}
const under = (px, py) => { const [x, y] = cellAt(px, py); return realm.cities.find((c) => x + realm.x >= c.x && x + realm.x < c.x + W && y + realm.y >= c.y && y + realm.y < c.y + H) }
const flyTo = (c, z) => { lookAt(c.x - realm.x + 60, c.y - realm.y + 50, z) }
/** Another city becomes (0, 0): the view moves with it, so nothing jumps. */
const center = (c) => { const dx = c.x - realm.x, dy = c.y - realm.y; realm.x = c.x; realm.y = c.y; eye.x -= dx; eye.tx -= dx; eye.y -= dy; eye.ty -= dy }
const giveBack = () => {
  const c = realm.own
  if (!c) return
  const state = new Uint8Array(SIZE + 256); state.set(view(Uint8Array, C, SIZE)); state.set(c.notes, SIZE)
  realm.workers[c.worker].postMessage({ give: c.id, mayor: c.mayor, state, at: realm.until - realm.until % 64 }); realm.own = null; realm.seen = '-'
}
const takeOver = (id) => {
  const c = realm.cities[id]
  giveBack()
  realm.taken = (d) => {
    view(Uint8Array, C, SIZE).set(d.state.subarray(0, SIZE)); c.notes = d.state.slice(SIZE); flag('mine', 1); center(c); realm.own = c; realm.near.delete(id); shown.fill(-1)
    seen = get('event_count') >>> 0; cityName = c.name; changed = true; before.clear(); $('news').textContent = ''; lookAt(60, 50, Math.max(eye.tz, 14)); mode()
  }
  realm.workers[c.worker].postMessage({ take: id })
}
const mode = () => { const far = !!realm && !realm.own; document.body.classList.toggle('far', far); document.body.classList.toggle('on', started); if (far) choose(TOOLS[0]) }

// Tools: number in the engine, name, first tile, tiles to a side

const HAND = -1, QUERY = 5, DOZER = 7, ROAD = 9
const TOOLS = [[HAND, L('Move', 'Mover')], [DOZER, L('Bulldozer', 'Excavadora'), 0, 1, 'B'], [ROAD, L('Road', 'Carretera'), 66, 1, 'R'], [8, L('Rail', 'Vía de tren'), 226, 1, 'T'], [6, L('Power line', 'Línea eléctrica'), 210, 1, 'P'], [11, L('Park', 'Parque'), 840, 1, 'K'],
  [0, L('Homes', 'Viviendas'), 240, 3, '1'], [1, L('Shops', 'Comercios'), 423, 3, '2'], [2, L('Industry', 'Industria'), 612, 3, '3'], [4, L('Police station', 'Policía'), 770, 3, '4'], [3, L('Fire station', 'Bomberos'), 761, 3, '5'], [10, L('Stadium', 'Estadio'), 779, 4, '6'],
  [13, L('Coal power plant', 'Central de carbón'), 745, 4, '7'], [14, L('Nuclear power plant', 'Central nuclear'), 811, 4, '8'], [12, L('Seaport', 'Puerto'), 693, 4, '9'], [15, L('Airport', 'Aeropuerto'), 709, 6, '0'], [QUERY, L('What is this?', '¿Qué es esto?'), 0, 1, 'Q']]
const COST = { 0: 100, 1: 100, 2: 100, 3: 500, 4: 500, 6: 5, 7: 1, 8: 20, 9: 10, 10: 5000, 11: 10, 12: 3000, 13: 3000, 14: 5000, 15: 10000 }
let tool = TOOLS[0]
const icon = (first, n) => {
  const c = sheet(n * 16, n * 16), g = c.getContext('2d')
  for (let i = 0; i < n * n; i++) put(g, first + i, i % n, i / n | 0)
  return c
}
const drawn = (path) => {
  const c = sheet(32, 32), g = c.getContext('2d')
  g.strokeStyle = '#e9e6df'; g.lineWidth = 2.5; g.lineJoin = g.lineCap = 'round'; g.stroke(new Path2D(path))
  return c
}
const PATHS = { [HAND]: 'M16 4v24M4 16h24M12 8l4-4 4 4M12 24l4 4 4-4M8 12l-4 4 4 4M24 12l4 4-4 4', [DOZER]: 'M4 24h16M4 20h16v8H4zM8 20v-8h8v8M20 24h4M25 14c4 4 4 10 0 14', [QUERY]: 'M11 12c0-8 11-8 11 0 0 5-6 4-6 9M16 26v1' }

// Doing things

let ghostTool = null, drag = null, pointer = null
const COPY = () => view(Uint8Array, GHOST, SIZE).set(view(Uint8Array, C, SIZE))
/** Uses the tool on the city c along what was dragged; gives the worst answer of the engine. */
const use = (c, t, a, b) => {
  const [n, , , size] = t
  if (n < 0 || n === QUERY) return 0
  if (size > 1) return E.city_drag(c, n, ...b, ...b)
  let r = 1
  if (n === DOZER || n === 11) {
    for (let x = Math.min(a[0], b[0]); x <= Math.max(a[0], b[0]); x++) for (let y = Math.min(a[1], b[1]); y <= Math.max(a[1], b[1]); y++) {
      const v = map(c)[x * H + y], s = E.city_drag(c, n, x, y, x, y)
      if (s < 1 && (v || n === 11) && (s === -2 || (a[0] === b[0] && a[1] === b[1]))) r = s
    }
    return r
  }
  const wide = Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]), turn = wide ? [b[0], a[1]] : [a[0], b[1]]
  r = E.city_drag(c, n, ...a, ...turn)
  if (turn[0] !== b[0] || turn[1] !== b[1]) r = Math.min(r, E.city_drag(c, n, ...turn, ...b))
  return r
}
const cell = (px, py) => { const [x, y] = cellAt(px, py); return [Math.floor(x), Math.floor(y)] }
let result = 0, price = 0
const ghost = [] // place and tile of every cell that the tool would change
const preview = () => {
  ghostTool = null; result = 0
  if (!pointer || tool[0] < 0 || (pointer.touch && !drag)) return hint()
  const b = cell(pointer.x, pointer.y), a = drag || b
  if (!on(...b)) return hint()
  ghostTool = { a, b }
  if (tool[0] !== QUERY) {
    COPY()
    result = use(GHOST, tool, a, b); price = get('funds') - get('funds', GHOST)
    ghost.length = 0
    if (result > 0) { const m = map(), k = map(GHOST); for (let i = 0; i < 12000; i++) if (m[i] !== k[i]) ghost.push(i, look(k[i])) }
  }
  hint()
}
const hint = () => {
  const [n, name, , , key] = tool, h = $('hint')
  h.className = ghostTool && n !== QUERY && result < 1 ? 'bad' : ''
  const why = result === -2 ? L('not enough money', 'no hay dinero') : result === -1 ? L('clear the ground first', 'despeja antes el terreno') : L('not possible here', 'aquí no se puede')
  h.innerHTML = n < 0 ? '' : `${name} <b>${ghostTool && n !== QUERY ? (result < 1 ? why : money(price)) : COST[n] ? money(COST[n]) : ''}</b>`
}
const commit = () => {
  if (!ghostTool) return
  const { a, b } = ghostTool
  if (tool[0] === QUERY) return query(...b)
  const r = use(C, tool, a, b)
  if (r < 1) { sound('no'); if (r) news(r === -2 ? 33 : 34) } else sound(tool[0] === DOZER ? 'doze' : tool[3] > 1 ? 'build' : 'lay')
  readEvents(); changed = true; preview(); status()
}
const choose = (t) => {
  tool = t; drag = null
  for (const b of $('tools').children) { b.classList.toggle('on', b.tool === t); b.setAttribute('aria-pressed', b.tool === t) }
  canvas.style.cursor = t[0] < 0 ? 'grab' : 'crosshair'; preview()
}

// Pointers: one paints or moves, two move and zoom

const touches = new Map()
let moved = null
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId); canvas.focus({ preventScroll: true }); wake()
  touches.set(e.pointerId, e)
  if (touches.size === 2) { drag = null; moved = true; preview(); return }
  pointer = { x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch' }
  if (e.button || tool[0] < 0 || touches.size > 2) { moved = true; return }
  drag = cell(e.clientX, e.clientY); preview()
}
canvas.onpointermove = (e) => {
  const old = touches.get(e.pointerId)
  if (old && touches.size === 2) {
    const other = [...touches.values()].find((t) => t.pointerId !== e.pointerId)
    const d = (a) => Math.hypot(a.clientX - other.clientX, a.clientY - other.clientY)
    eye.tx -= (e.clientX - old.clientX) / 2 / eye.z; eye.ty -= (e.clientY - old.clientY) / 2 / eye.z
    zoomAt((e.clientX + other.clientX) / 2, (e.clientY + other.clientY) / 2, d(e) / Math.max(1, d(old)))
  } else if (old && moved) {
    lookAt(eye.tx - (e.clientX - old.clientX) / eye.z, eye.ty - (e.clientY - old.clientY) / eye.z); eye.x = eye.tx; eye.y = eye.ty
  }
  if (old) touches.set(e.pointerId, e)
  if (touches.size < 2) { pointer = { x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch' }; preview() }
}
canvas.onpointerup = canvas.onpointercancel = (e) => {
  touches.delete(e.pointerId)
  if (drag && e.type === 'pointerup') commit()
  drag = null
  if (!touches.size) moved = null
  preview()
}
canvas.onpointerleave = () => { if (!drag) { pointer = null; preview() } }
canvas.oncontextmenu = (e) => e.preventDefault()
canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * (e.ctrlKey ? .01 : e.deltaMode ? .05 : .0016))) }, { passive: false })
const held = new Set()
onkeydown = (e) => {
  if (e.target.tagName === 'INPUT' && e.target.type === 'text') return
  if (e.key === 'Escape') { if (!$('panel').hidden) close(); else choose(TOOLS[0]); return }
  if (!$('panel').hidden || e.ctrlKey || e.metaKey || e.altKey) return
  if (/^Arrow/.test(e.key)) { held.add(e.key); e.preventDefault() }
  if (e.key === ' ') { e.preventDefault(); setSpeed(speed ? 0 : lastSpeed) }
  if (e.key === '+' || e.key === '=') zoomAt(innerWidth / 2, innerHeight / 2, 1.4)
  if (e.key === '-') zoomAt(innerWidth / 2, innerHeight / 2, 1 / 1.4)
  const t = TOOLS.find((t) => t[4] === e.key.toUpperCase())
  if (t) choose(t)
}
onkeyup = (e) => held.delete(e.key)
onblur = () => held.clear()

// Sound, made here from noise and waves

let audio = null, quiet = localStorage.bloodopolisQuiet === '1'
const wake = () => { if (!audio) try { audio = new AudioContext() } catch { quiet = true } audio?.resume() }
const tone = (type, from, to, long, loud, wait = 0) => {
  const t = audio.currentTime + wait, o = audio.createOscillator(), g = audio.createGain()
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + long)
  g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(.001, t + long)
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + long)
}
const noise = (from, to, long, loud, wait = 0) => {
  const n = audio.sampleRate * long, b = audio.createBuffer(1, n, audio.sampleRate), d = b.getChannelData(0), t = audio.currentTime + wait
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1
  const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain()
  s.buffer = b; f.type = 'lowpass'; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + long)
  g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(.001, t + long)
  s.connect(f).connect(g).connect(audio.destination); s.start(t)
}
const SOUNDS = {
  lay: () => tone('square', 420, 260, .05, .05), build: () => { tone('triangle', 160, 90, .12, .3); tone('square', 520, 780, .09, .04, .06) },
  doze: () => noise(1400, 200, .22, .25), no: () => { tone('square', 150, 140, .12, .08); tone('square', 110, 100, .2, .08, .14) },
  128: () => { noise(3000, 60, .9, .5); tone('sine', 110, 30, .7, .4) }, 129: () => { noise(900, 40, 1.6, .6); tone('sine', 70, 22, 1.3, .5) },
  130: () => { tone('sawtooth', 196, 194, .3, .07); tone('sawtooth', 247, 245, .3, .07); tone('sawtooth', 196, 194, .5, .07, .4) }, 131: () => tone('sawtooth', 98, 92, 1.8, .12),
  132: () => { tone('sawtooth', 90, 320, .5, .25); tone('sawtooth', 320, 60, 1.1, .25, .5); noise(1200, 300, 1.4, .15) }, 133: () => { for (let i = 0; i < 9; i++) noise(700, 200, .06, .12, i * .08) },
  siren: () => { for (let i = 0; i < 3; i++) { tone('sine', 620, 1180, .4, .08, i * .8); tone('sine', 1180, 620, .4, .08, i * .8 + .4) } }, win: () => [523, 659, 784, 1047].map((f, i) => tone('triangle', f, f * 1.001, .5, .2, i * .13)),
}
const last = {}
const sound = (s) => {
  if (quiet || !audio || audio.state !== 'running' || !SOUNDS[s] || performance.now() - (last[s] || -9999) < 250) return
  last[s] = performance.now(); SOUNDS[s]()
}

// News

let seen = 0
const said = {}
const news = (id, x = -1, y = -1) => {
  if (performance.now() - (said[id] || -99999) < 6000) return
  said[id] = performance.now()
  const b = document.createElement('button'), box = $('news')
  b.className = 'msg' + ((id > 19 && id < 28) || id === 29 || id === 30 || id > 41 && id < 45 || id === 48 ? ' hot' : (id > 34 && id < 40) || id === 47 ? ' nice' : '')
  b.textContent = MESSAGES[id]
  b.onclick = () => { if (on(x, y)) lookAt(x, y, Math.max(eye.tz, 28)); b.remove() }
  box.append(b)
  while (box.children.length > 3) box.firstChild.remove()
  setTimeout(() => b.remove(), 9000)
}
const readEvents = () => {
  if (!started) return
  const n = get('event_count') >>> 0, ring = view(Uint32Array, C + AT.events, 32)
  if (n - seen > 32 || n < seen) seen = Math.max(0, n - 32)
  for (; seen < n; seen++) {
    const e = ring[seen % 32], id = e & 255, x = (e >> 16 & 255) - 1, y = (e >>> 24) - 1
    if (id === 140) { shake = 1.6; sound(129) } else if (id === 141) { setSpeed(0); budget() } else if (id === 142) end(false)
    else if (id > 127) sound(id)
    else {
      if (id === 47) end(true)
      if ((id > 19 && id < 28) || id === 43 || id === 30) sound('siren')
      if (id !== 32) news(id, x, y)
    }
  }
}

// Time: ticks of the engine in a second; 768 are a year

const SPEEDS = [0, 16, 64, 256, 3072]
let speed = 1, lastSpeed = 1, owed = 0, changed = true, counted = 0
const setSpeed = (s) => {
  if (s) lastSpeed = s
  speed = s
  ;[...$('speeds').children].forEach((b, i) => { b.classList.toggle('on', i === s); b.setAttribute('aria-pressed', i === s) })
}
const before = new Map()
const advance = (dt) => {
  if (realm) govern(dt)
  if (realm && !realm.own) return
  if (!speed || (started && !$('panel').hidden)) return
  if (!started) { owed += dt * (get('city_year') < 1930 ? 500 : 60); const n = owed | 0; owed -= n; return grow(n) }
  owed = Math.min(owed + dt * SPEEDS[speed], SPEEDS[speed] * .1)
  const each = Math.max(1, Math.round(SPEEDS[speed] / 16)), t0 = performance.now()
  let n = Math.floor(owed)
  owed -= n
  if (!n) return
  while (n > 1 && performance.now() - t0 < 9) { const k = Math.min(n - 1, 16); E.city_run(C, k, Math.min(16, each)); n -= k; counted += k }
  before.clear(); for (const s of sprites()) before.set(s.id, s)
  E.city_run(C, 1, Math.min(16, each)); counted++
  changed = true; readEvents()
}
const sprites = function* () {
  const at = C + AT.sprites
  for (let i = get('sprite_list'), n = 0; i > 0 && n < 200; n++) {
    const s = view(Int32Array, at + (i - 1) * SPRITE_SIZE, SPRITE_SIZE / 4), f = (k) => s[SPRITE[k] / 4]
    if (f('frame') > 0) yield { id: i + ':' + f('kind'), kind: f('kind'), frame: f('frame'), x: f('x'), y: f('y') }
    i = f('next')
  }
}
const OFFSET = [0, [32, -16], [32, -16], [24, 0], [32, -16], [24, 0], [24, 0], [24, 0]]

const draw = (now) => {
  const w = Math.round(innerWidth * ratio), h = Math.round(innerHeight * ratio)
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
  const blink = now % 1200 < 600
  if ((!realm || realm.own) && (changed || blink !== draw.blink)) { paintTown(blink); draw.blink = blink; if (changed) paintVeil(); changed = false }
  const k = eye.z * ratio / 16
  pen.setTransform(1, 0, 0, 1, 0, 0); pen.fillStyle = started && !realm ? '#0d0f17' : (started ? '#6666e6' : '#c6130e'); pen.fillRect(0, 0, w, h)
  pen.imageSmoothingEnabled = k < 1; pen.imageSmoothingQuality = 'low'
  pen.setTransform(k, 0, 0, k, Math.round(w / 2 - (eye.x + shake * (Math.random() - .5)) * 16 * k), Math.round(h / 2 - (eye.y + shake * (Math.random() - .5)) * 16 * k))
  if (realm) drawCountry(k)
  if (realm && !realm.own) return
  if (!started) { pen.save(); pen.setTransform(1, 0, 0, 1, 0, 0); pen.drawImage(sign, signAt[0], signAt[1]); pen.restore() }
  pen.imageSmoothingEnabled = k < 1; started ? pen.drawImage(town, 0, 0) : pen.drawImage(town, 16, 16, 1888, 1568, 16, 16, 1888, 1568)
  if (layer) {
    pen.fillStyle = '#0d0f1799'; pen.fillRect(0, 0, W * 16, H * 16)
    const block = LAYERS[layer][2]
    pen.imageSmoothingEnabled = block > 1; pen.drawImage(veil, 0, 0, veil.width * block * 16, veil.height * block * 16); pen.imageSmoothingEnabled = k < 1
  }
  const g = ghostTool
  if (g) {
    const s = tool[3], ask = tool[0] === QUERY, bad = result < 1 && !ask
    if (!bad && !ask) {
      for (let i = 0; i < ghost.length; i += 2) put(pen, ghost[i + 1], ghost[i] / H | 0, ghost[i] % H)
      pen.fillStyle = `rgba(255,255,255,${.18 + .1 * Math.sin(now / 160)})`
      for (let i = 0; i < ghost.length; i += 2) pen.fillRect((ghost[i] / H | 0) * 16, ghost[i] % H * 16, 16, 16)
    }
    const [x, y] = s > 1 ? [g.b[0] - 1, g.b[1] - 1] : [Math.min(g.a[0], g.b[0]), Math.min(g.a[1], g.b[1])]
    const box = [x * 16, y * 16, (s > 1 ? s : Math.abs(g.a[0] - g.b[0]) + 1) * 16, (s > 1 ? s : Math.abs(g.a[1] - g.b[1]) + 1) * 16]
    if (bad) { pen.fillStyle = '#ff332266'; pen.fillRect(...box) }
    pen.strokeStyle = bad ? '#ff5a4d' : '#fff'; pen.lineWidth = 2 / k; pen.strokeRect(...box)
  }
  const part = speed && speed < 3 ? Math.min(1, owed) : 1
  for (const s of [...sprites()].reverse()) {
    const [ox, oy] = OFFSET[s.kind], big = KINDS[s.kind][0], b = before.get(s.id)
    const near = b && Math.abs(b.x - s.x) + Math.abs(b.y - s.y) < 40
    const x = (near ? b.x + (s.x - b.x) * part : s.x) + ox, y = (near ? b.y + (s.y - b.y) * part : s.y) + oy
    const from = [(Math.min(s.frame, KINDS[s.kind][1]) - 1) * 48, (s.kind - 1) * 48, big, big]
    if (s.kind === 2 || s.kind === 3) pen.drawImage(shadows, ...from, x + 9, y + 14, big, big)
    pen.drawImage(figures, ...from, x, y, big, big)
  }
}

// The small map and the numbers

const small = (c, target) => {
  const g = target.getContext('2d'), im = g.createImageData(W, H), px = new Uint32Array(im.data.buffer), m = map(c)
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) px[y * W + x] = average[m[x * H + y] & 1023]
  g.putImageData(im, 0, 0)
  return g
}
const miniMap = () => {
  if (realm && !realm.own) return
  const g = small(C, $('mini')), w = innerWidth / eye.z, h = innerHeight / eye.z
  g.strokeStyle = '#fff'; g.lineWidth = 1
  g.strokeRect(Math.round(eye.x - w / 2) + .5, Math.round(eye.y - h / 2) + .5, Math.round(w) - 1, Math.round(h) - 1)
}
{
  const go = (e) => { if (e.buttons) { const r = $('mini').getBoundingClientRect(); lookAt((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H) } }
  $('mini').onpointerdown = (e) => { $('mini').setPointerCapture(e.pointerId); go(e) }
  $('mini').onpointermove = go
}
let cityName = 'Bloodopolis'
const status = () => {
  if (realm) {
    const c = realm.own
    if (c) { c.people = get('city_pop_last'); const m = map(), im = new ImageData(60, 50), px = new Uint32Array(im.data.buffer); for (let i = 0; i < 3000; i++) px[i] = average[m[(i % 60) * 200 + (i / 60 | 0) * 2] & 1023]; realm.show(c, im) }
    const best = [...realm.cities].sort((a, b) => b.people - a.people), year = 1900 + realm.until / 768 | 0, all = best.reduce((n, c) => n + c.people, 0)
    realm.best = best.slice(0, 60)
    if (!c) {
      const mid = under(innerWidth / 2, innerHeight / 2)
      text('name', L('The country', 'El país')); text('date', String(year)); text('funds', number(CITIES)); text('lFunds', L('Cities', 'Ciudades')); text('pop', number(all))
      realm.here = eye.z > .9 ? mid : null
      $('here').hidden = !realm.here
      if (realm.here) { text('hereName', realm.here.name); text('herePeople', number(realm.here.people)); const m = realm.staff[realm.here.mayor]; text('hereMayor', m ? `${m.name}${m.who ? ': ' + m.who : ''}${m.by ? ` (${m.by})` : ''}` : L('The first mayor', 'El primer alcalde')) }
    }
    const list = $('ranks')
    if (!list.children.length) for (let i = 0; i < 9; i++) { const b = document.createElement('button'); b.onclick = () => { if (!i) { byMayor = !byMayor; status() } else if (b.city !== undefined) flyTo(realm.cities[b.city], 14) }; list.append(b) }
    let rows = best.slice(0, 8).map((o) => [o.name, o.people, o.id])
    if (byMayor && realm.staff.length) {
      const sum = realm.staff.map((m) => [m.name, 0, 0, 0])
      for (const o of best) if (o.mayor >= 0) { const t = sum[o.mayor]; t[1] += o.people; t[3]++; if (t[3] === 1) t[2] = o.id }
      rows = sum.filter((t) => t[3]).map((t) => [t[0], Math.round(t[1] / t[3]), t[2]]).sort((a, b) => b[1] - a[1]).slice(0, 8)
    }
    const put = (b, s) => { if (b.textContent !== s) b.textContent = s }
    put(list.children[0], byMayor ? L('Best mayors ⇄', 'Mejores alcaldes ⇄') : L('Biggest cities ⇄', 'Ciudades mayores ⇄'))
    for (let i = 0; i < 8; i++) { const b = list.children[i + 1], t = rows[i]; b.city = t?.[2]; put(b, t ? `${i + 1}. ${t[0]}  ${number(t[1])}` : '') }
    if (!c) return
  }
  if (!started) return $('live') && text('live', `${get('city_year')} · ${number(get('city_pop_last'))} ${L('people', 'habitantes')}`)
  text('lFunds', L('Funds', 'Fondos'))
  text('name', cityName); text('date', `${MONTHS[get('city_month')]} ${get('city_year')}`); text('funds', money(get('funds'))); $('funds').classList.toggle('neg', get('funds') < 0)
  text('pop', number(get('city_pop_last') || (get('phase') ? 0 : 20 * (get('res_pop') + 8 * (get('com_pop') + get('ind_pop'))))))
  const g = $('rci').firstChild.getContext('2d')
  g.clearRect(0, 0, 58, 34); g.font = '700 10px system-ui'; g.textAlign = 'center'
  ;[['res_valve', 2000, '#4ee06a', L('H', 'V')], ['com_valve', 1500, '#7f8dff', L('S', 'C')], ['ind_valve', 1500, '#ffe14d', 'I']].forEach(([f, most, color, letter], i) => {
    const v = get(f) / most, x = 4 + i * 18
    g.fillStyle = '#2a3046'; g.fillRect(x, 1, 14, 32); g.fillStyle = color; const h = Math.abs(v) * 16
    g.fillRect(x, v > 0 ? 17 - h : 17, 14, h); g.fillStyle = '#fff'; g.fillText(letter, x + 7, 21)
  })
}

// Windows

const panel = (html, wide) => {
  const p = $('panel')
  p.innerHTML = `<div class="box" role="dialog" aria-modal="true"${wide ? ` style="width:min(${wide}px,100%)"` : ''}>${html}</div>`; p.className = ''; p.hidden = false
  p.querySelectorAll('[data-do]').forEach((b) => (b.onclick = () => ACTIONS[b.dataset.do](b.dataset.with, b)))
  p.querySelector('button,input')?.focus({ preventScroll: true })
}
const close = () => { $('panel').hidden = true; status() }
$('panel').onpointerdown = (e) => { if (e.target === $('panel') && started) close() }
const button = (what, label, extra = '', kind = '') => `<button class="b ${kind}" data-do="${what}" data-with="${extra}">${label}</button>`
const safe = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt()};`)
let started = false, seed = 0, level = 0

// The first picture: the name in buildings, and an island where the first mayor builds a city while you look
const word = sheet(88 * 16, 34 * 16), ORDERS = alloc(1540), NOTES = alloc(256)
let sign = word, signAt = [0, 0], lived = 0
const grow = (n) => { for (; n > 0; n--) { if (lived++ % 64 === 0) E.city_govern(C, ORDERS, NOTES, 64); E.city_run(C, 1, 4) } changed = true }
const poster = () => {
  const FONT = { B: 'e9e9e', L: '8888f', O: '69996', D: 'e999e', I: 'e444e', P: 'e9e88', S: '7861e' }, g = word.getContext('2d'), at = []
  ;['BLOOD', 'OPOLIS'].forEach((w, k) => [...w].forEach((a, i) => [...FONT[a]].forEach((row, y) => {
    for (let x = 0; x < 4; x++) if (parseInt(row, 16) >> (3 - x) & 1) at.push([(1 - k) * 7.5 + i * 15 + x * 3, k * 18 + y * 3, k ? 432 + 9 * (Math.random() * 20 | 0) : 261 + 9 * (Math.random() * 16 | 0)])
  })))
  g.fillStyle = '#1a1210'; for (const [x, y] of at) g.fillRect(x * 16 + 16, y * 16 + 16, 48, 48)
  for (const [x, y, t] of at) for (let i = 0; i < 9; i++) put(g, t + i, x + i % 3, y + (i / 3 | 0))
  const land = [131, 626, 257, 394, 1122, 1038, 653, 1137, 592, 97, 1499, 676][Math.random() * 12 | 0]
  zero(C); E.city_generate(C, land, 0); flag('disasters', 0); set('funds', 200000); grow(768 * 2)
}
/** Puts the name and the island where the page has left room for them. */
const place = () => {
  if (started || !$('word')) return
  const a = $('word').getBoundingClientRect(), b = $('isle').getBoundingClientRect(), z = Math.min(b.width / 114, b.height / 92), k = Math.min(a.width / 88, a.height / 34)
  signAt = [Math.round(a.left * ratio), Math.round(a.top * ratio)]; sign = sheet(Math.ceil(88 * k * ratio), Math.ceil(34 * k * ratio))
  const g = sign.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(word, 0, 0, sign.width, sign.height)
  eye.x = eye.tx = 60 - (b.left + b.width / 2 - innerWidth / 2) / z; eye.y = eye.ty = 50 - (b.top + b.height / 2 - innerHeight / 2) / z; eye.z = eye.tz = z
}
const about = () => `<p class="fine">${L('Written in Blood by an AI from the source of Micropolis, the free version of the original. <span>GPL-3.0-or-later</span>. No connection with Electronic Arts.', 'Escrito en Blood por una IA a partir del código de Micropolis, la versión libre del original. <span>GPL-3.0-or-later</span>. Sin relación con Electronic Arts.')}${SOURCE ? ` <a href="${SOURCE}">${L('Source and how to write a mayor', 'Código y cómo escribir un alcalde')}</a> · <a href="NOTICE.txt">${L('Licence, no warranty', 'Licencia, sin garantía')}</a>` : ''}</p>`
const title = () => {
  const kept = localStorage.bloodopolis && (!started || realm), first = `${kept ? button('resume', L('Continue', 'Continuar'), '', started ? '' : 'go') : ''}${button('fresh', L('New city', 'Ciudad nueva'), '', kept || started ? '' : 'go')}${button('country', L('A country of 1,000 cities', 'Un país de 1.000 ciudades'))}`
  const more = `${button('scenarios', L('Scenarios', 'Escenarios'))}${button('open', L('Open a file', 'Abrir archivo'))}${button('hire', L('Bring your mayor', 'Trae tu alcalde'))}`
  if (!started) {
    panel(`<h1>Bloodopolis</h1><div id="word"></div><p class="lead">${L('The whole city game of 1989. Then a thousand at once, with mayors written by AIs.', 'El juego de ciudades de 1989, entero. Y mil a la vez, con alcaldes escritos por IA.')}</p><div id="isle"><span id="live"></span></div><div class="first">${first}</div><div class="more">${more}</div>${about()}`)
    $('panel').className = 'intro'; document.activeElement.blur(); status(); return place()
  }
  const own = !(realm && !realm.own)
  panel(`<h1>Bloodopolis</h1><div class="menu">${button('close', own ? L('Back to the city', 'Volver a la ciudad') : L('Back to the country', 'Volver al país'), '', 'go')}
  ${own ? `${button('budget', L('Budget', 'Presupuesto'))}${button('people', L('Opinion', 'Opinión'))}${button('graphs', L('Graphs', 'Gráficas'))}${button('disasters', L('Disasters', 'Desastres'))}${button('save', L('Save a file', 'Guardar archivo'))}${button('link', L('Copy a link', 'Copiar enlace'))}${realm ? button('leave', L('Give the city back', 'Devolver la ciudad')) : ''}` : ''}${button('quiet', quiet ? L('Sound: off', 'Sonido: no') : L('Sound: on', 'Sonido: sí'))}</div><div class="menu">${first}${more}</div>${about()}`)
}
const fresh = () => {
  seed = (Math.random() * 1e6) | 0
  panel(`<h2>${L('New city', 'Ciudad nueva')}</h2><canvas id="land" width="120" height="100"></canvas>
    <input type="text" id="called" maxlength="30" value="${safe(L('New Town', 'Villa Nueva'))}" aria-label="${L('Name', 'Nombre')}">
    <div class="row" id="levels">${LEVELS.map((l, i) => button('level', `${l} · ${money([20000, 10000, 5000][i])}`, i, i === level ? 'on' : '')).join('')}</div>
    <div class="row">${button('found', L('Build here', 'Construir aquí'), '', 'go')}${button('other', L('Other land', 'Otro terreno'))}${button('title', L('Back', 'Volver'))}</div>`, 520)
  land()
}
const land = () => { zero(GHOST); E.city_generate(GHOST, seed, level); small(GHOST, $('land')) }
const begin = (name) => {
  closeCountry(); cityName = name; started = true; mode(); shown.fill(-1); $('news').textContent = ''; for (const k in said) delete said[k]; seen = get('event_count') >>> 0; changed = true; before.clear(); owed = 0; lookAt(60, 50, Math.max(least() * 1.15, 14)); close(); setSpeed(1); hello = true
}
let hello = false
const budget = () => {
  const row = (label, id, value) => `<tr><td>${label}</td><td id="${id}">${value}</td></tr>`
  const part = (label, i, k) => `<div><label>${label} <b id="p${i}"></b><input type="range" min="0" max="100" value="${Math.round(view(Float32Array, C + AT[k + '_percent'], 1)[0] * 100)}" data-part="${i}"></label></div>`
  panel(`<h2>${L('Budget', 'Presupuesto')} ${get('city_year')}</h2><label>${L('Taxes', 'Impuestos')} <b id="tax"></b><input type="range" min="0" max="20" value="${get('city_tax')}" id="taxes"></label>
    ${part(L('Roads and rails', 'Carreteras y vías'), 0, 'road')}${part(L('Police', 'Policía'), 1, 'police')}${part(L('Fire stations', 'Bomberos'), 2, 'fire')}
    <table>${row(L('Taxes collected last year', 'Impuestos del último año'), 'b0', '')}${row(L('Spending', 'Gasto'), 'b1', '')}${row(L('Result', 'Resultado'), 'b2', '')}${row(L('Funds', 'Fondos'), 'b3', '')}</table>
    <div class="row"><button class="b${flag('auto_budget') ? ' on' : ''}" data-do="auto">${L('Pay every year without asking', 'Pagar cada año sin preguntar')}</button>${button('go', L('Done', 'Listo'), '', 'go')}</div>`, 520)
  const show = () => {
    $('tax').textContent = get('city_tax') + ' %'
    const spent = ['road', 'police', 'fire'].map((k, i) => { const p = view(Float32Array, C + AT[k + '_percent'], 1)[0], f = get(k + '_fund'); $('p' + i).textContent = `${Math.round(p * 100)} % · ${money(Math.trunc(f * p))}`; return Math.trunc(f * p) }).reduce((a, b) => a + b)
    $('b0').textContent = money(get('tax_fund')); $('b1').textContent = money(spent); $('b2').textContent = money(get('tax_fund') - spent); $('b3').textContent = money(get('funds'))
  }
  $('taxes').oninput = (e) => { set('city_tax', +e.target.value); show() }
  $('panel').querySelectorAll('[data-part]').forEach((r) => (r.oninput = () => { E.city_fund(C, +r.dataset.part, +r.value); show() }))
  show()
}
const people = () => {
  const votes = view(Int32Array, C + AT.votes, 11), worst = [...view(Int32Array, C + AT.problems, 4)].filter((p) => p < 7)
  const row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`
  panel(`<h2>${L('What people think', 'Qué opina la gente')}</h2><p class="lead">${L(`${get('city_yes')} % say the mayor does a good job.`, `El ${get('city_yes')} % aprueba a su alcalde.`)}</p>
    <table>${worst.map((p) => row(PROBLEMS[p], votes[p] + ' %')).join('')}</table><p>${L('The year in numbers', 'El año en números')}</p>
    <table>${row(L('Population', 'Población'), number(Math.max(0, get('city_pop'))))}${row(L('Change', 'Cambio'), number(get('city_pop_delta')))}${row(L('Size', 'Tamaño'), CLASSES[get('city_class')])}${row(L('Assessed value', 'Valor'), money(get('assessed_value')))}${row(L('Level', 'Dificultad'), LEVELS[get('level')])}${row(L('Score', 'Puntuación'), `${get('city_score')} (${get('city_score_delta') > 0 ? '+' : ''}${get('city_score_delta')})`)}</table>
    <div class="row">${button('close', L('Done', 'Listo'), '', 'go')}</div>`, 480)
}
const LINES = [['res_hist', '#4ee06a', L('Homes', 'Viviendas')], ['com_hist', '#7f8dff', L('Shops', 'Comercios')], ['ind_hist', '#ffe14d', L('Industry', 'Industria')], ['money_hist', '#ffffff', L('Cash flow', 'Caja')], ['crime_hist', '#ff5a4d', L('Crime', 'Crimen')], ['pollution_hist', '#cc7f66', L('Pollution', 'Contaminación')]]
const graphs = (from = 0) => {
  from = +from || 0
  const most = Math.max(1, ...LINES.slice(0, 3).flatMap(([f]) => [...view(Int16Array, C + AT[f] + from * 2, 120)]))
  const line = ([f, color], i) => `<polyline fill="none" stroke="${color}" stroke-width="2" vector-effect="non-scaling-stroke" points="${[...view(Int16Array, C + AT[f] + from * 2, 120)].map((v, k) => `${(119 - k) * 5},${(200 - v / (i < 3 ? most : 256) * 196).toFixed(1)}`).join(' ')}"/>`
  panel(`<h2>${L('Graphs', 'Gráficas')}</h2><svg viewBox="0 0 595 202" style="width:100%;background:var(--ink2);border-radius:4px">${LINES.map(line).join('')}</svg>
    <div class="row">${LINES.map(([, c, n]) => `<span><b style="color:${c}">━</b> ${n}</span>`).join('')}</div>
    <div class="row">${button('graphs', L('10 years', '10 años'), 0, from ? '' : 'on')}${button('graphs', L('120 years', '120 años'), 120, from ? 'on' : '')}${button('close', L('Done', 'Listo'), '', 'go')}</div>`)
}
const query = (x, y) => {
  const t = map()[x * H + y] & 1023, at = (f, b) => view(b > 2 ? Int16Array : Uint8Array, C + AT[f], 12000 / b)[(x / b | 0) * Math.ceil(H / b) + (y / b | 0)]
  const step = (v, ...names) => names[Math.max(0, Math.min(3, v))], land = at('land_value', 2), growth = at('growth', 8), dirt = at('pollution', 2)
  const kind = t >= 916 && t < 932 ? 15 : GROUND_FROM.findLastIndex((f) => t >= f)
  const row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`
  panel(`<h2>${GROUND[kind]}</h2><table>${row(L('Density', 'Densidad'), step(at('pop_density', 2) >> 6, ...list('Low|Medium|High|Very high', 'Baja|Media|Alta|Muy alta')))}
    ${row(L('Land value', 'Valor del suelo'), step(land < 30 ? 0 : land < 80 ? 1 : land < 150 ? 2 : 3, ...list('Slum|Lower class|Middle class|High', 'Muy bajo|Bajo|Medio|Alto')))}
    ${row(L('Crime', 'Crimen'), step(at('crime', 2) >> 6, ...list('Safe|Light|Moderate|Dangerous', 'Seguro|Leve|Moderado|Peligroso')))}
    ${row(L('Pollution', 'Contaminación'), step(dirt > 0 && dirt < 64 ? 1 : dirt >> 6, ...list('None|Moderate|Heavy|Very heavy', 'Nula|Moderada|Alta|Muy alta')))}
    ${row(L('Growth', 'Crecimiento'), step(growth < 0 ? 0 : !growth ? 1 : growth > 100 ? 3 : 2, ...list('Declining|Stable|Slow|Fast', 'En declive|Estable|Lento|Rápido')))}</table>
    <div class="row">${button('close', L('Done', 'Listo'), '', 'go')}</div>`, 380)
}
const end = (won) => { sound(won ? 'win' : 'no'); panel(`<h2>${MESSAGES[won ? 47 : 48]}</h2><div class="row">${button('close', L('Keep governing', 'Seguir gobernando'), '', 'go')}${button('scenarios', L('Scenarios', 'Escenarios'))}</div>`, 460) }
const say = (t) => { const b = document.createElement('div'); b.className = 'msg nice'; b.textContent = t; $('news').append(b); setTimeout(() => b.remove(), 5000) }

// Keeping cities. A file is the original's .cty; the browser keeps the whole state.

const squeeze = async (data, way) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(way)).arrayBuffer())
const pack = async (data) => { const b = await squeeze(data, new CompressionStream('deflate-raw')); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '') }
const unpack = (s) => squeeze(bytes(atob(s.replace(/-/g, '+').replace(/_/g, '/'))), new DecompressionStream('deflate-raw'))
const saved = () => { E.city_save(C, BUFFER, FILE); return view(Uint8Array, BUFFER, FILE).slice() }
const load = (file, name, scenario = 0) => {
  if (file.length < FILE) return say(L('This is no city file.', 'Este archivo no es una ciudad.'))
  view(Uint8Array, BUFFER, FILE).set(file.subarray(0, FILE)); zero(C); E.city_load(C, scenario, BUFFER, FILE); begin(name)
}
const keep = async () => { if (started && !realm) try { localStorage.bloodopolis = JSON.stringify([SIZE, cityName, await pack(view(Uint8Array, C, SIZE).slice())]) } catch { /* no room */ } }
const picker = document.createElement('input')
picker.type = 'file'; picker.accept = '.cty'
picker.onchange = async () => { const f = picker.files[0]; if (f) load(new Uint8Array(await f.arrayBuffer()), f.name.replace(/\.\w+$/, '')); picker.value = '' }

const ACTIONS = {
  country: async () => { closeCountry(); await openCountry(); started = true; shown.fill(-1); close(); eye.x = eye.tx = COLS * GX / 2; eye.y = eye.ty = ROWS * GY / 2; eye.z = eye.tz = least(); setSpeed(3); mode() },
  leave: () => { giveBack(); mode(); lookAt(eye.tx, eye.ty, 1.6) },
  title, fresh, budget, people, graphs, close, go: () => { close(); setSpeed(lastSpeed) },
  level: (i, b) => { level = +i; for (const o of $('levels').children) o.classList.toggle('on', o === b); land() }, other: () => { seed = (Math.random() * 1e6) | 0; land() },
  found: () => { const name = $('called').value.trim() || 'Bloodopolis'; zero(C); E.city_generate(C, seed, level); begin(name); news(45) },
  resume: async () => { try { const [size, name, data] = JSON.parse(localStorage.bloodopolis); if (size !== SIZE) throw 0; view(Uint8Array, C, SIZE).set(await unpack(data)); begin(name) } catch { delete localStorage.bloodopolis; fresh() } },
  scenarios: () => panel(`<h2>${L('Scenarios', 'Escenarios')}</h2><div class="grid">${SCENARIOS.map(([n, y, t], i) => `<button class="card" data-do="scenario" data-with="${i}"><b>${n}, ${y}</b><span>${t}</span></button>`).join('')}</div><div class="row">${button('title', L('Back', 'Volver'))}</div>`, 860),
  scenario: async (i) => { try { load(new Uint8Array(await (await fetch(`cities/${SCENARIO_FILES[i]}.cty`)).arrayBuffer()), SCENARIOS[i][0], +i + 1) } catch { say(L('The scenario could not be loaded.', 'No se pudo cargar el escenario.')) } },
  open: () => picker.click(),
  hire: () => { const f = document.createElement('input'); f.type = 'file'; f.accept = '.wasm'; f.onchange = async () => { if (!f.files[0]) return; say(L('Your mayor is on trial…', 'Tu alcalde está a prueba…')); try { await interview(f.files[0]); byMayor = true; ACTIONS.country(); say(L(`${guest.name} governs one city in ten.`, `${guest.name} gobierna una de cada diez ciudades.`)) } catch { guest = null; say(L('This mayor did not pass the trial.', 'Este alcalde no pasó la prueba.')) } }; f.click() }, auto: (_, b) => b.classList.toggle('on', flag('auto_budget', flag('auto_budget') ? 0 : 1)),
  disasters: () => panel(`<h2>${L('Disasters', 'Desastres')}</h2><div class="grid">${DISASTERS.map((d, i) => `<button class="card" data-do="disaster" data-with="${i}"><b>${d}</b></button>`).join('')}</div><div class="row"><button class="b${flag('disasters') ? ' on' : ''}" data-do="chance">${L('They also come by themselves', 'También ocurren solos')}</button>${button('close', L('Back', 'Volver'))}</div>`),
  disaster: (i) => { E.city_disaster(C, +i); changed = true; close(); readEvents() }, chance: (_, b) => b.classList.toggle('on', flag('disasters', flag('disasters') ? 0 : 1)),
  save: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([saved()])); a.download = cityName.replace(/[^\p{L}\d]+/gu, '_') + '.cty'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000) },
  link: async () => { const u = `${location.href.split('#')[0]}#${encodeURIComponent(cityName)}=${await pack(saved())}`; try { await navigator.clipboard.writeText(u); close(); say(L('Link copied.', 'Enlace copiado.')) } catch { prompt('Link', u) } },
  quiet: (_, b) => { quiet = !quiet; localStorage.bloodopolisQuiet = quiet ? '1' : ''; wake(); b.textContent = quiet ? L('Sound: off', 'Sonido: no') : L('Sound: on', 'Sonido: sí') },
}

// The page

for (const t of TOOLS) {
  const b = document.createElement('button')
  b.tool = t; b.title = `${t[1]}${COST[t[0]] ? ' · ' + money(COST[t[0]]) : ''}${t[4] ? ` (${t[4]})` : ''}`; b.setAttribute('aria-label', b.title)
  b.append(PATHS[t[0]] ? drawn(PATHS[t[0]]) : icon(t[2], t[3])); b.onclick = () => { wake(); choose(t) }
  $('tools').append(b)
}
;['❚❚', '▶', '▶▶', '▶▶▶', '⏭'].forEach((s, i) => {
  const b = document.createElement('button')
  b.className = 'b'; b.textContent = s; b.title = list('Pause|Slow|Normal|Fast|As fast as it goes', 'Pausa|Lento|Normal|Rápido|Lo más rápido posible')[i]; b.setAttribute('aria-label', b.title); b.onclick = () => setSpeed(i)
  $('speeds').append(b)
})
{
  const s = document.createElement('select')
  s.setAttribute('aria-label', L('Layer', 'Capa')); LAYERS.forEach(([n], i) => s.add(new Option(n, i))); s.onchange = () => { layer = +s.value; changed = true; s.blur() }
  $('layers').append(s)
}
$('hereGo').textContent = L('Govern this city', 'Gobernar esta ciudad'); $('hereGo').onclick = () => realm?.here && takeOver(realm.here.id)
$('hereIn').textContent = L('Come closer', 'Acercarse'); $('hereIn').onclick = () => realm?.here && flyTo(realm.here, 14)
$('menu').textContent = 'Bloodopolis'; $('menu').onclick = title; $('rci').onclick = budget; $('rci').title = L('What the city wants: homes, shops, industry', 'Lo que pide la ciudad: viviendas, comercios, industria')
text('lDate', L('Date', 'Fecha')); text('lFunds', L('Funds', 'Fondos')); text('lPop', L('Population', 'Población'))
const fit = () => { ratio = Math.min(devicePixelRatio || 1, 2); limit(); place() }
onresize = fit; fit()

let then = performance.now(), slow = 0, stored = then
const loop = (now) => {
  const dt = Math.min(.1, (now - then) / 1000)
  then = now
  try { advance(dt) } catch (e) { console.error('engine', e, E.__blood_last_trap_ptr?.()); setSpeed(0); say(L('The engine stopped. Your last save is safe.', 'El motor se detuvo. Tu última partida guardada está a salvo.')) }
  if (started) for (const k of held) { const d = dt * 900 / eye.z; lookAt(eye.tx + (k === 'ArrowRight') * d - (k === 'ArrowLeft') * d, eye.ty + (k === 'ArrowDown') * d - (k === 'ArrowUp') * d) }
  const f = 1 - Math.exp(-dt * 14)
  eye.x += (eye.tx - eye.x) * f; eye.y += (eye.ty - eye.y) * f; eye.z *= (eye.tz / eye.z) ** f
  shake = shake > .02 ? shake * Math.exp(-dt * 1.5) : 0
  draw(now)
  if (now - slow > 200) { slow = now; status(); miniMap(); if (ghostTool && !drag) preview() }
  if (now - stored > 20000) { stored = now; keep() }
  requestAnimationFrame(loop)
}
addEventListener('visibilitychange', () => { if (document.hidden) keep() })
poster(); choose(TOOLS[0]); setSpeed(1)
const shared = location.hash.slice(1).match(/^(.*?)=(.+)$/)
if (shared) unpack(shared[2]).then((f) => { load(f, decodeURIComponent(shared[1])); history.replaceState(0, '', location.pathname) }).catch(title)
else title()
requestAnimationFrame(loop)
window.city = { realm: () => realm, takeOver, flyTo, get, set, flag, view, E, C, eye, AT, map, setSpeed, load, saved, sprites, TOOLS, cellAt } // for the console and the checks
