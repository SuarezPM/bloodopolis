// A monster crosses Tokyo. The scenario's city, the menu's monster, the original's rules.
import { Town, mix } from '/media/studio.js'
export const W = 1280, H = 560, FPS = 15, LENGTH = 75
let t, x, y
const find = () => t.sprites().find((s) => s.kind === 5)
export const setup = async () => {
  t = await Town.open({ city: '/out/cities/tokyo.cty', scenario: 5, disasters: false }); t.run(768)
  for (let i = 0; i < 200; i++) { t.e.city_disaster(t.c, 4); t.run(60); const m = find(); if (!m || m.y < 500 || m.y > 1200 || m.x < 350 || m.x > 1500) continue; const now = t.keep(); t.run(6 * LENGTH); const lives = find(); t.back(now); if (lives) break }
  const m = find(); x = m.x / 16 + 3; y = m.y / 16 + 1.5
}
export const draw = (g) => { t.run(6, 4); const m = find(); if (m) { x = mix(x, m.x / 16 + 3, .15); y = mix(y, m.y / 16 + 1.5, .15) } t.film(g, W, H, x, y, 24) }
