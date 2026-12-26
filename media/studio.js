// The studio: real cities with real mayors, painted by hand, picture by picture. Runs in a page that media/shoot.mjs opens.
import { AT, SIZE, SPRITE_SIZE } from '/out/layout.mjs'

export const RED = '#c6130e', DARK = '#1a1210'
const file = async (f) => new Uint8Array(await (await fetch(f)).arrayBuffer())
const module = {}, rooms = new Map()
const load = (f) => (module[f] ||= (async () => { const e = new WebAssembly.Instance(await WebAssembly.compile(await file(f))).exports; e.__wasm_call_ctors?.(); return e })()) // one instance for all
export const sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }

// the pictures of the game: 14 colours and nothing
const ART = await (await fetch('/web/art.txt')).text(), COLORS = 'cc7f663f3f3f7f7f7f6666e600000000e600bfbfbf007f00997f4cffffff0000e6ffff00ff0000ff7f00'.match(/../g).map((h) => parseInt(h, 16))
const KINDS = [0, [32, 5], [32, 8], [48, 11], [48, 8], [48, 16], [48, 3], [48, 6]], OFFSET = [0, [32, -16], [32, -16], [24, 0], [32, -16], [24, 0], [24, 0], [24, 0]]
const tiles = sheet(512, 512), figures = sheet(768, 336), shadows = sheet(768, 336)
{
  const paint = (c, n, at) => { const g = c.getContext('2d'), im = g.createImageData(c.width, c.height); at((i, k) => { const l = ART.charCodeAt(k) - 97; if (l < 14) { im.data.set(COLORS.slice(l * 3, l * 3 + 3), i * 4); im.data[i * 4 + 3] = 255 } }); g.putImageData(im, 0, 0) }
  let k = 0
  paint(tiles, 0, (dot) => { for (let t = 0; t < 956; t++) for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) dot(((t >> 5) * 16 + y) * 512 + (t & 31) * 16 + x, k++) })
  paint(figures, 0, (dot) => { for (let i = 1; i < 8; i++) for (let f = 0; f < KINDS[i][1]; f++) for (let x = 0; x < KINDS[i][0]; x++) for (let y = 0; y < KINDS[i][0]; y++) dot(((i - 1) * 48 + y) * 768 + f * 48 + x, k++) })
  const g = shadows.getContext('2d'); g.drawImage(figures, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0006'; g.fillRect(0, 0, 768, 336)
}
const small = {} // the tiles at 8, 4, 2 and 1 points, each averaged from its own picture
for (const s of [8, 4, 2, 1]) { let from = small[s * 2] || tiles; const c = sheet(from.width / 2, from.height / 2), g = c.getContext('2d'); g.imageSmoothingQuality = 'low'; g.drawImage(from, 0, 0, c.width, c.height); small[s] = c }
small[16] = tiles

export class Town {
  /** seed: the land; mayor: a folder of mayors/, or nobody; grain: points for a cell in the painting (16, 8, 4, 2, 1). */
  static async open({ seed = 1, mayor = null, city = null, funds = 200000, disasters = true, grain = 16, scenario = 0 }) {
    const t = new Town(), e = (t.e = await load('/out/city.wasm'))
    const room = (x, n) => { const p = x.blood_alloc(n, 16) >>> 0; new Uint8Array(x.memory.buffer, p, n).fill(0); return p }
    t.c = room(e, SIZE); t.orders = room(e, 1540); t.at = 0; e.city_start(t.c, seed)
    if (city) { const f = await file(city), p = room(e, 27120); new Uint8Array(e.memory.buffer).set(f.subarray(0, 27120), p); e.city_load(t.c, scenario, p, 27120) } else { e.city_generate(t.c, seed, 0); t.set('funds', funds) }
    new Uint8Array(e.memory.buffer)[t.c + AT.disasters] = disasters ? 1 : 0
    if (mayor) { const m = (t.m = await load(`/out/mayors/${mayor}.wasm`)); if (!rooms.has(m)) rooms.set(m, [room(m, SIZE), room(m, 1540), room(m, 256)]); [t.mc, t.mo, t.mn] = rooms.get(m); t.notes = new Uint8Array(256) }
    t.grain = grain; t.paper = sheet(120 * grain, 100 * grain); t.brush = t.paper.getContext('2d', { alpha: false }); t.shown = new Int16Array(12000).fill(-1)
    return t
  }
  keep() { return new Uint8Array(this.e.memory.buffer, this.c, SIZE).slice() }
  back(state) { new Uint8Array(this.e.memory.buffer).set(state, this.c) }
  view(T, f, n) { return new T(this.e.memory.buffer, this.c + AT[f], n) }
  get(f) { return this.view(Int32Array, f, 1)[0] }
  set(f, v) { this.view(Int32Array, f, 1)[0] = v }
  /** Ticks: 64 are a month, 768 a year. */
  run(n, animate = 4) {
    while (n > 0) {
      if (this.m && this.at % 64 === 0) {
        const mem = new Uint8Array(this.m.memory.buffer)
        mem.set(new Uint8Array(this.e.memory.buffer, this.c, SIZE), this.mc); mem.fill(0, this.mo, this.mo + 4); mem.set(this.notes, this.mn); this.m.mayor(this.mc, this.mo, this.mn, 64); this.notes.set(new Uint8Array(this.m.memory.buffer, this.mn, 256))
        new Uint8Array(this.e.memory.buffer).set(new Uint8Array(this.m.memory.buffer, this.mo, 1540), this.orders); this.e.city_obey(this.c, this.orders)
      }
      const k = Math.min(n, 64 - (this.at % 64)); this.e.city_run(this.c, k, animate); this.at += k; n -= k
    }
  }
  sprites() {
    const out = []
    for (let i = this.get('sprite_list'), k = 0; i > 0 && k < 200; k++) { const s = new Int32Array(this.e.memory.buffer, this.c + AT.sprites + (i - 1) * SPRITE_SIZE, 15); if (s[2] > 0) out.push({ id: i, kind: s[1], frame: s[2], x: s[3], y: s[4] }); i = s[0] }
    return out
  }
  paint(map = this.view(Uint16Array, 'map', 12000), blink = false) {
    const g = this.grain, a = small[g]
    for (let i = 0; i < 12000; i++) {
      let t = map[i] & 1023; if (t > 955) t = 414 + (t - 956) % 9
      if (blink && (map[i] & 0x8400) === 0x400) t = 827
      if (t !== this.shown[i]) { this.shown[i] = t; this.brush.drawImage(a, (t & 31) * g, (t >> 5) * g, g, g, (i / 100 | 0) * g, i % 100 * g, g, g) }
    }
    return this.paper
  }
  /** Paints the town so that cell (x, y) is in the middle of the picture, z points to a cell. */
  film(g, w, h, x, y, z, { still = false } = {}) {
    this.paint()
    const k = z / this.grain
    g.fillStyle = RED; g.fillRect(0, 0, w, h)
    g.save(); g.translate(w / 2 - x * z, h / 2 - y * z); g.scale(k, k); g.imageSmoothingEnabled = k % 1 !== 0; g.imageSmoothingQuality = 'high'; g.drawImage(this.paper, 0, 0); g.restore()
    if (still) return
    g.save(); g.translate(w / 2 - x * z, h / 2 - y * z); g.scale(z / 16, z / 16); g.imageSmoothingEnabled = z % 16 !== 0
    for (const s of this.sprites().reverse()) {
      const [ox, oy] = OFFSET[s.kind], b = KINDS[s.kind][0], from = [(Math.min(s.frame, KINDS[s.kind][1]) - 1) * 48, (s.kind - 1) * 48, b, b]
      if (s.kind === 2 || s.kind === 3) g.drawImage(shadows, ...from, s.x + ox + 9, s.y + oy + 14, b, b)
      g.drawImage(figures, ...from, s.x + ox, s.y + oy, b, b)
    }
    g.restore()
  }
}

const FONT = { B: 'e9e9e', L: '8888f', O: '69996', D: 'e999e', P: 'e9e88', I: 'e444e', S: '7861e' }
/** The blocks of the word in units of one block, with (0, 0) at the left top of its box. */
export const WORD = (() => {
  const out = []
  ;['BLOOD', 'OPOLIS'].forEach((word, row) => [...word].forEach((a, i) => [...FONT[a]].forEach((bits, y) => { for (let x = 0; x < 4; x++) if (parseInt(bits, 16) >> (3 - x) & 1) out.push({ x: i * 5 + x + (row ? 0 : 2.5), y: y + row * 6, row, letter: i }) })))
  return out
})()
export const WORD_W = 29, WORD_H = 11
/** What a block of w by h throws on the red, as on the title of the game: a third of a block down and to the right. Paint all of them before the blocks. */
export const shade = (g, x, y, w, h) => { g.fillStyle = DARK; g.fillRect(x + w / 3, y + h / 3, w + .5, h + .5) }
export const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
export const mix = (a, b, t) => a + (b - a) * t
/** The built part of a town, 84 by 70 cells, as the first arguments of drawImage: a small block shows more of it. */
export const part = (t) => [t.paint(), 0, 6 * t.grain, 84 * t.grain, 70 * t.grain]
