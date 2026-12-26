// Same land, same money, thirty years: 25 mayors.
import { RED, Town } from '/media/studio.js'
export const W = 1280, H = 1080, FPS = 10, LENGTH = 100
const ALL = 'orla rex atom smoke superbloc vico planner ziggy harbour otto rings twins ines brann abacus ledger mabel rail gamble street miser garden untaxed police village'.split(' ')
let t
export const setup = async () => { t = await Promise.all(ALL.map((m) => Town.open({ seed: 7919, mayor: m, grain: 4 }))) }
export const draw = (g, n) => {
  g.fillStyle = RED; g.fillRect(0, 0, W, H); const w = 248, h = 207, d = 7, x0 = (W - 5 * w - 4 * d) / 2, y0 = (H - 5 * h - 4 * d) / 2
  t.forEach((t, i) => { if (n < 86) t.run(268); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(t.paint(), x0 + (i % 5) * (w + d), y0 + (i / 5 | 0) * (h + d), w, h) })
}
