// The card for links: the word on red, one picture. 1280 by 640.
import { RED, Town, WORD, WORD_H, WORD_W, part } from '/media/studio.js'
export const W = 1280, H = 640, FPS = 1, LENGTH = 1
const MAYORS = ['orla', 'rex', 'atom', 'vico', 'superbloc', 'ziggy', 'planner', 'rings', 'twins', 'otto', 'ines', 'vico', 'harbour', 'abacus', 'street', 'rail']
export const draw = async (g) => {
  const U = 41, V = U * 5 / 6, towns = await Promise.all(WORD.map((b, i) => Town.open({ seed: 100 + i * 37, mayor: MAYORS[i * 7 % MAYORS.length], grain: 4 })))
  g.fillStyle = RED; g.fillRect(0, 0, W, H)
  WORD.forEach((b, i) => { towns[i].run(768 * 14); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(...part(towns[i]), W / 2 + (b.x - WORD_W / 2) * U, H / 2 + (b.y - WORD_H / 2) * V, U + .5, V + .5) })
}
