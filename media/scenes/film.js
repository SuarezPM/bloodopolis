// The film. No interface and no words: a city begins, a country bursts out of it, monsters come, and the cities write their name.
// Cut to Grieg's "In the Hall of the Mountain King" (media/film.sh); times are seconds of that recording.
import { DARK, RED, Town, WORD, WORD_H, WORD_W, ease, mix, part, shade, sheet } from '/media/studio.js'
export const W = 1280, H = 720, FPS = 30, T0 = 88.35, END = 152, LENGTH = Math.round((END - T0) * FPS)
const ALL = 'orla vico ziggy atom street village rings garden rail superbloc mabel police rex smoke twins otto ines brann harbour abacus ledger miser gamble untaxed planner'.split(' ')
const LAND = 7919, on = (t) => Math.round((t - T0) * FPS)
const night = (g, a) => { if (a > 0) { g.globalAlpha = Math.min(1, a); g.fillStyle = DARK; g.fillRect(0, 0, W, H); g.globalAlpha = 1 } }
const bars = (g, k) => { const b = 92 * k; g.fillStyle = DARK; g.fillRect(0, 0, W, b); g.fillRect(0, H - b, W, b) }
const shake = (s, n) => [Math.sin(n * 12.9) * s, Math.cos(n * 7.7) * s]

// a city from nothing: slow at first, the camera rises
const birth = {
  from: 88.35, async open() { this.t = await Town.open({ seed: LAND, mayor: 'vico', disasters: false }) },
  draw(g, s, n, long) {
    const k = s / long
    this.t.run(Math.round(6 + 170 * k * k))
    const z = 44 * (8.4 / 44) ** ease(k * 1.04), e = ease(k)
    this.t.film(g, W, H, mix(34, 47, e), mix(30, 43, e), z); night(g, 1 - s / 2.2); bars(g, 1)
  },
}
// the blow: out of the heart, and it is one of a thousand
const COLS = 44, ROWS = 36
const country = {
  from: 101.59, async open() {
    const spots = []
    for (let i = 0; i < COLS * ROWS; i++) { const x = i % COLS, y = i / COLS | 0, u = (x + .5) / COLS * 2 - 1, v = (y + .5) / ROWS * 2 - 1; spots.push([1.2 - u * u - v * v + .35 * Math.sin(u * 4 + 2) * Math.cos(v * 5 - 2) + .2 * Math.sin(u * 9 - v * 7 + 4), x, y]) }
    spots.sort((a, b) => b[0] - a[0])
    this.towns = []
    for (const [i, [, x, y]] of spots.slice(0, 1000).entries()) this.towns.push({ x, y, t: i ? await Town.open({ seed: 1000 + i * 13, mayor: ALL[(x * 7 + y * 11 + i) % 25], grain: 1 }) : birth.t || await Town.open({ seed: LAND, mayor: 'vico', disasters: false }) })
    if (!birth.t) this.towns[0].t.run(768 * 9)
    for (const [i, o] of this.towns.entries()) if (i) o.t.run(64 * 20) // they have begun already
    this.face = sheet(COLS * 62, ROWS * 52); this.g = this.face.getContext('2d'); this.g.fillStyle = RED; this.g.fillRect(0, 0, this.face.width, this.face.height)
    for (const o of this.towns) this.show(o)
  },
  show(o) { this.g.imageSmoothingEnabled = true; this.g.drawImage(o.t.paint(), o.x * 62, o.y * 52, 62, 52) },
  draw(g, s, n, long) {
    for (let i = n % 8; i < 1000; i += 8) { const o = this.towns[i]; if (i) o.t.run(448); this.show(o) }
    const h = this.towns[0], far = H / (ROWS * 104) * .97, k = 1 - (1 - Math.min(1, s / 5.4)) ** 2.6, z = 8.4 * (far / 8.4) ** k
    const f = (1 / 8.4 - 1 / z) / (1 / 8.4 - 1 / far), cx = mix(h.x * 124 + 47, COLS * 62, Math.min(1, f)), cy = mix(h.y * 104 + 43, ROWS * 52, Math.min(1, f)), [a, b] = shake(26 * Math.exp(-s * 3), n)
    g.fillStyle = RED; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2 - cx * z + a, H / 2 - cy * z + b); g.scale(z * 2, z * 2); g.imageSmoothingEnabled = true; g.drawImage(this.face, 0, 0); g.restore()
    if (z > 1) { h.t.run(64); g.save(); g.translate(W / 2 - cx * z + a, H / 2 - cy * z + b); g.scale(z / 16, z / 16); g.imageSmoothingEnabled = true; g.drawImage(h.t.paint(), h.x * 124 * 16, h.y * 104 * 16); g.restore() }
    bars(g, 1 - ease(s / .5))
  },
}
// the same land under one mayor after another, a cut on each beat
const lands = {}
const mayor = (name, from, z = 10.8, x = 60, y = 47, years = 24) => ({
  from, async open() { this.t = lands[name] ||= await Town.open({ seed: LAND, mayor: name, disasters: false }); if (this.t.at < years * 768) this.t.run(years * 768 - this.t.at) },
  draw(g, s) { this.t.run(4); this.t.film(g, W, H, x, y, z * (1 + s * .05)) },
})
// what a city fears
const beast = (from, city, scenario, seconds, z, kind, call) => ({
  from, async open() {
    const t = (this.t = await Town.open({ city: `/out/cities/${city}.cty`, scenario, disasters: false })); t.run(768)
    for (let i = 0; i < 80; i++) { t.e.city_disaster(t.c, call); t.run(90); const m = this.find(); if (!m || m.x < 200 || m.x > 1500 || m.y < 200 || m.y > 1300) continue; const now = t.keep(); t.run(3 * 30 * (seconds + .5) | 0); const lives = this.find(); t.back(now); if (lives) break } // most monsters drown, as in the original; this one lasts for the shot
    const m = this.find(); this.x = m ? m.x / 16 + 3 : 60; this.y = m ? m.y / 16 + 1.5 : 50
  },
  find() { return this.t.sprites().find((s) => s.kind === kind) },
  draw(g, s, n) {
    this.t.run(3, 4); const m = this.find()
    if (m) { this.x = mix(this.x, m.x / 16 + 3, .12); this.y = mix(this.y, m.y / 16 + 1.5, .12) }
    const [a, b] = shake(.05, n); this.t.film(g, W, H, this.x + a, this.y + b, z * (1 + s * .03))
  },
})
const ruin = { // a reactor melts
  from: 121.79, async open() { const t = (this.t = await Town.open({ city: '/out/cities/boston.cty', scenario: 7, disasters: false })); t.run(700); const m = t.view(Uint16Array, 'map', 12000); const i = m.findIndex((v) => (v & 1023) === 816); this.x = (i / 100 | 0) + .5; this.y = i % 100 + .5 },
  draw(g, s, n) { if (n === 12) this.t.e.city_disaster(this.t.c, 5); this.t.run(3, 4); const [a, b] = shake(n > 12 ? .5 * Math.exp(-(s - .4) * 1.4) : 0, n); this.t.film(g, W, H, this.x + a, Math.min(this.y, 88) + b, 32 - s * 2) },
}
const wall = { // all of them, on one land, from nothing
  from: 129.79, async open() { this.t = await Promise.all(ALL.map((m) => Town.open({ seed: LAND, mayor: m, grain: 4, disasters: false }))) },
  draw(g, s) {
    g.fillStyle = RED; g.fillRect(0, 0, W, H); const w = 156, h = 130, k = 1 + .004 * s
    this.t.forEach((t, i) => { t.run(110); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; const x = W / 2 + ((i % 5 - 2.5) * (w + 8) + 4) * k, y = H / 2 + ((i / 5 | 0) - 2.5) * (h + 7) * k + 3; g.drawImage(t.paint(), x, y, w * k, h * k) })
  },
}
const word = { // the name
  from: 147.89, async open() { this.t = await Promise.all(WORD.map((b, i) => Town.open({ seed: 100 + i * 37, mayor: ALL[i * 7 % 25], grain: 4 }))); for (const t of this.t) t.run(768 * 6) },
  draw(g, s, n, long) {
    g.fillStyle = RED; g.fillRect(0, 0, W, H); const U = 40, V = U * 5 / 6
    const come = (b) => ease((s * 1.5 - (b.row ? .55 : 0) - b.letter * .06) / .28)
    for (const b of WORD) { const k = come(b); g.globalAlpha = k; if (k > 0) shade(g, W / 2 + (b.x - WORD_W / 2) * U, H / 2 + (b.y - WORD_H / 2) * V, U, V) }
    WORD.forEach((b, i) => {
      const k = come(b); if (k <= 0) return
      this.t[i].run(48); g.globalAlpha = k; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'
      const d = (1 - k) * 60; g.drawImage(...part(this.t[i]), W / 2 + (b.x - WORD_W / 2) * U, H / 2 + (b.y - WORD_H / 2) * V + 0 - d, U + .5, V + .5)
    })
    g.globalAlpha = 1; night(g, (s - long + .6) / .6)
  },
}
const beats = [107.14, 107.83, 108.53, 109.25, 109.88, 110.59, 111.29, 112.02, 112.72, 113.39, 114.08], run = ['orla', 'ziggy', 'atom', 'village', 'rings', 'garden', 'superbloc', 'street', 'rex', 'mabel', 'rail']
const SHOTS = [birth, country, ...beats.map((b, i) => mayor(run[i], b)), beast(114.75, 'tokyo', 5, 3.4, 34, 5, 4), beast(118.35, 'detroit', 6, 3.4, 30, 6, 2), ruin, beast(125.65, 'san_francisco', 2, 4.2, 26, 5, 4), wall,
  mayor('orla', 137.13, 22, 40, 46, 30), mayor('ziggy', 138.62, 26, 52, 40), mayor('atom', 140.03, 26, 40, 45), mayor('vico', 142.05, 26, 36, 40), mayor('vico', 143.89, 15, 42, 42), mayor('vico', 145.61, 8.4, 47, 43), word]
SHOTS.forEach((s, i) => { s.a = on(s.from); s.b = i + 1 < SHOTS.length ? on(SHOTS[i + 1].from) : LENGTH })
/** The picture from which a shot has to be played to be right at picture n. */
export const start = (n) => SHOTS.find((s) => n < s.b).a
export const draw = async (g, n) => {
  const s = SHOTS.find((s) => n < s.b)
  if (!s.ready) { s.ready = true; console.log('shot at', s.from); await s.open() }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; s.draw(g, (n - s.a) / FPS, n - s.a, (s.b - s.a) / FPS)
}
