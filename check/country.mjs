// Is the country of the page the same as the native engine makes it, and how fast is it?
//   PLAYWRIGHT=... [CHROMIUM=...] node check/country.mjs URL YEARS [CITIES to compare]
import { createRequire } from 'module'
import { spawnSync } from 'child_process'
import { readFileSync } from 'fs'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core')
const [url, years = 5, some = 10] = process.argv.slice(2), native = new URL('../out/bloodopolis', import.meta.url).pathname
const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errors = []
p.on('pageerror', (e) => errors.push(String(e)))
await p.goto(url); await p.locator('[data-do=country]').click()
await p.waitForFunction(() => city.realm()?.until > 0, null, { timeout: 60000 })
const speed = await p.evaluate(async (years) => {
  city.setSpeed(4)
  const r = city.realm(), u = r.until, t = performance.now(); let n = 0
  while (r.until - u < years * 768) { await new Promise(requestAnimationFrame); n++ }
  const s = (performance.now() - t) / 1000; city.setSpeed(0); r.owed = 0
  return { cities: r.cities.length, seconds_for_a_year: +(s / ((r.until - u) / 768)).toFixed(2), pictures_a_second: +(n / s).toFixed(1), people: r.cities.reduce((a, c) => a + c.people, 0), workers: r.workers.length }
}, +years)
console.log(JSON.stringify(speed))
await p.waitForFunction(() => city.realm().workers.every((w) => w.ready))
let same = 0
for (let i = 0; i < +some; i++) {
  const { seed, until, file } = await p.evaluate(async () => {
    const r = city.realm(), c = r.cities[Math.random() * r.cities.length | 0]
    if (r.own) r.own = null // the city is only looked at, and not given back
    city.takeOver(c.id); while (r.own !== c) await new Promise((f) => setTimeout(f, 20))
    return { seed: c.seed, until: r.until, file: [...city.saved()] }
  })
  const f = `/tmp/country-${process.pid}.cty`
  spawnSync(native, [until, seed, 1, 'new'], { env: { MAYOR: '1', SAVE: f } })
  const ok = Buffer.from(file).equals(readFileSync(f)); same += ok
  if (!ok) console.log('DIFFERENT', seed, until)
}
console.log(`${same} of ${some} cities drawn at random equal the native engine; errors: ${errors.length} ${errors[0] || ''}`)
await b.close(); process.exit(same === +some && !errors.length ? 0 : 1)
