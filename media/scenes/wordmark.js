// BLOODOPOLIS, written in 110 cities. All of them grow; one is a heart, and the picture goes to see it and comes back.
import { RED, Town, WORD, WORD_H, WORD_W, ease, mix, part, shade } from '/media/studio.js'
export const W = 1280, H = 560, FPS = 14, LENGTH = 126
const U = 41, V = U * 5 / 6 // a block, 120 by 100 cells
const MAYORS = ['orla', 'rex', 'atom', 'smoke', 'superbloc', 'ziggy', 'planner', 'rings', 'twins', 'otto', 'ines', 'brann', 'harbour', 'abacus', 'vico', 'street', 'rail']
let towns, hero
export const setup = async () => {
  hero = WORD.findIndex((b) => b.row === 1 && b.letter === 2 && b.x === 11 && b.y === 6) // the top of the O in the middle
  towns = await Promise.all(WORD.map((b, i) => Town.open(i === hero ? { seed: 7919, mayor: 'vico', grain: 16 } : { seed: 100 + i * 37, mayor: MAYORS[i * 7 % MAYORS.length], grain: 4 })))
  for (const t of towns) t.run(768 * 3)
}
export const draw = (g, n) => {
  for (const t of towns) t.run(96)
  // seconds: rest 1.6, in 2.4, stay 1.6, out 2.4, rest 1
  const s = n / FPS, k = ease((s - 1.6) / 2.4) - ease((s - 5.6) / 2.4), b = WORD[hero]
  const z = 28 ** k, hx = (b.x + .53) * U, hy = (b.y + .5) * V, far = z === 1 ? 0 : (1 - 1 / z) / (1 - 1 / 28)
  const cx = mix(WORD_W * U / 2, hx, far), cy = mix(WORD_H * V / 2, hy, far)
  g.fillStyle = RED; g.fillRect(0, 0, W, H)
  for (const b of WORD) shade(g, W / 2 + (b.x * U - cx) * z, H / 2 + (b.y * V - cy) * z, U * z, V * z)
  WORD.forEach((b, i) => {
    const x = W / 2 + (b.x * U - cx) * z, y = H / 2 + (b.y * V - cy) * z, w = U * z, h = V * z
    if (x > W || y > H || x + w < 0 || y + h < 0) return
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(...part(towns[i]), x, y, w + .5, h + .5)
  })
}
