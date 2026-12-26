// One zoom from the whole country to a street and back, while everything lives: the longest time between two pictures.
//   PLAYWRIGHT=... [CHROMIUM=...] node check/zoom.mjs URL [FILM.webm] [WIDTH HEIGHT]
import { createRequire } from 'module'
import { renameSync } from 'fs'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core')
const [url, film, w = 1280, h = 720] = process.argv.slice(2), size = { width: +w, height: +h }
const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
const c = await b.newContext({ viewport: size, locale: 'en-US', ...(film ? { recordVideo: { dir: '/tmp', size } } : {}) }), p = await c.newPage()
await p.goto(url); await p.waitForTimeout(1200); await p.locator('[data-do=country]').click()
await p.waitForTimeout(8000)
const r = await p.evaluate(async () => {
  city.setSpeed(2); await new Promise((f) => setTimeout(f, 500))
  const o = city.realm(), e = city.eye, best = [...o.cities].sort((a, b) => b.people - a.people)[0], from = e.z, x = best.x + 60, y = best.y + 50, sx = e.x, sy = e.y
  let worst = 0, n = 0, at = performance.now(); const gaps = []
  for (const way of [1, -1]) {
    const t0 = performance.now(), long = 7000
    for (let t = 0; t < long; t = performance.now() - t0) {
      const k = way > 0 ? t / long : 1 - t / long, z = from * (40 / from) ** k, f = 1 - (from / z - from / 40) / (1 - from / 40)
      e.z = e.tz = z; e.x = e.tx = sx + (x - sx) * f; e.y = e.ty = sy + (y - sy) * f
      await new Promise(requestAnimationFrame); const now = performance.now(); gaps.push(now - at); worst = Math.max(worst, now - at); at = now; n++
    }
  }
  gaps.sort((a, b) => a - b)
  return { longest_gap_ms: +worst.toFixed(1), middle_gap_ms: +gaps[n >> 1].toFixed(1), over_50_ms: gaps.filter((g) => g > 50).length, pictures: n }
})
console.log(JSON.stringify(r)); await c.close(); if (film) renameSync(await p.video().path(), film); await b.close()
process.exit(r.longest_gap_ms > 100 ? 1 : 0)
