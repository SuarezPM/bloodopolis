// 1989 or Blood? Eight strips of one city: the original engine and ours by turns, closing into a single picture.
// The maps of the original come from check/reference.cpp (media/make.sh writes out/kyoto.maps); every one has to equal ours, or there is no picture.
import { RED, Town, ease } from '/media/studio.js'
export const W = 1280, H = 560, FPS = 12, LENGTH = 96
const STEP = 32, Z = 16
let ours, theirs, maps
export const setup = async () => {
  ours = await Town.open({ seed: 1000000000, city: '/out/original/core/content/micropolis/cities/kyoto.cty' }); ours.set('next_random', 42)
  theirs = await Town.open({ seed: 1000000000, city: '/out/original/core/content/micropolis/cities/kyoto.cty' })
  maps = new Uint16Array(await (await fetch('/out/kyoto.maps')).arrayBuffer())
}
export const draw = (g, n) => {
  ours.run(STEP, 1)
  const old = maps.subarray(n * 12000, (n + 1) * 12000), now = ours.view(Uint16Array, 'map', 12000)
  if (!now.every((v, i) => v === old[i])) throw Error('the engines differ in picture ' + n)
  const a = ours.paint(now), b = theirs.paint(old), s = n / FPS, open = 1 - ease((s - 1.3) / 1.2) + ease((s - 6.4) / 1.2)
  g.fillStyle = RED; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = false
  const w = (W - 16) / 8, gap = 14 * open, x0 = 4 * 16, y0 = 24 * 16
  for (let i = 0; i < 8; i++) { const cut = w - gap, off = (i % 2 ? 1 : -1) * 34 * open, h = H - 16 - 68 * open; g.drawImage(i % 2 ? a : b, x0 + i * w + gap / 2, y0 + 34 * open, cut, h, 8 + i * w + gap / 2, 8 + 34 * open + off, cut, h) }
}
