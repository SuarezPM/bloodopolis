// Films the page: title, a city built by hand and its growth, a monster.  PLAYWRIGHT=... [CHROMIUM=...] node check/film.mjs URL OUT.webm
import { createRequire } from 'module'
import { renameSync } from 'fs'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core')
const [url, out] = process.argv.slice(2), size = { width: 1280, height: 720 }
const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
const c = await b.newContext({ viewport: size, recordVideo: { dir: '/tmp', size }, locale: 'en-US' }), p = await c.newPage(), wait = (t) => p.waitForTimeout(t)
await p.goto(url); await wait(2600)
await p.locator('[data-do=fresh]').click(); await wait(900)
await p.locator('[data-do=found]').click()
await p.evaluate(() => { const m = city.map(); for (let x = 30; x < 92; x++) for (let y = 26; y < 72; y++) m[x * 100 + y] = 0; city.set('funds', 300000); city.flag('disasters', 0); const e = city.eye; e.tx = 60; e.ty = 47; e.tz = 17; city.setSpeed(1) })
const at = (x, y) => p.evaluate(([x, y]) => [innerWidth / 2 + (x + .5 - city.eye.x) * city.eye.z, innerHeight / 2 + (y + .5 - city.eye.y) * city.eye.z], [x, y])
const pick = (n) => p.evaluate((n) => [...document.getElementById('tools').children].find((t) => t.tool[0] === n).click(), n)
const press = async (a, z = a, steps = 6) => { await p.mouse.move(...await at(...a)); await p.mouse.down(); await p.mouse.move(...await at(...z), { steps }); await p.mouse.up() }
await wait(500)
await pick(13); await press([37, 32]); await pick(9)
for (const y of [36, 43, 50, 57]) await press([36, y], [82, y], 10)
for (const x of [35, 83]) await press([x, 36], [x, 57], 6)
await pick(6); await press([36, 34], [36, 62], 4)
// the rest goes on with the same engine calls that the mouse makes, faster
await p.evaluate(async () => {
  const { E, C } = city, put = (n, x, y) => E.city_drag(C, n, x, y, x, y)
  for (const [k, y] of [34, 38, 41, 45, 48, 52, 55, 59].entries()) for (let i = 0; i < 15; i++) {
    const x = 38 + i * 3, n = k < 2 ? 2 : (i === 7 && k === 4) ? 4 : (i === 8 && k === 3) ? 3 : i > 4 && i < 10 ? 1 : 0
    if (y > 34 || x > 40) put(n, x, y)
    if (i % 3 === 0) await new Promise(requestAnimationFrame)
  }
  put(10, 86, 46); put(13, 87, 38); put(15, 86, 52); put(12, 87, 60)
})
await pick(-1); await p.mouse.move(640, 700)
await p.evaluate(() => { city.setSpeed(3) }); await wait(3000)
// a big city of 1957, and its visitor
await p.locator('#menu').click(); await p.locator('[data-do=scenarios]').click(); await p.locator('[data-do=scenario]').nth(4).click()
await p.evaluate(() => { city.setSpeed(2); const e = city.eye; e.x = e.tx = 66; e.y = e.ty = 48; e.z = 9; e.tz = 26 }); await wait(2200)
await p.evaluate(() => { document.querySelector('#layers select').selectedIndex = 1; document.querySelector('#layers select').onchange() }); await wait(1100)
await p.evaluate(() => { document.querySelector('#layers select').selectedIndex = 0; document.querySelector('#layers select').onchange(); city.set('pollution_max_x', 72); city.set('pollution_max_y', 40); const live = () => [...city.sprites()].some((s) => s.kind === 5)
  let n = 0; do { city.E.city_disaster(city.C, 4); city.E.city_run(city.C, 60, 4); n++ } while (!live() && n < 60); return n }).then((n) => console.log('monsters called:', n)) // most of them drown, as in the original
for (let i = 0; i < 22; i++) { await p.evaluate(() => { const m = [...city.sprites()].find((s) => s.kind === 5); if (m) { city.eye.tx = m.x / 16 + 3; city.eye.ty = m.y / 16 + 1; city.eye.tz = 34 } }); await wait(300) }
await p.evaluate(() => { city.eye.tz = 7; city.eye.tx = 60; city.eye.ty = 50 }); await wait(1200)
await c.close(); renameSync(await p.video().path(), out); await b.close()
