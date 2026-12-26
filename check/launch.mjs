// Films the launch: the country grows, one zoom into the city that is a heart, and the mayors.
//   PLAYWRIGHT=... [CHROMIUM=...] node check/launch.mjs URL OUT.webm      prints the seconds at which each part begins
import { createRequire } from 'module'
import { renameSync } from 'fs'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core')
const [url, out] = process.argv.slice(2), size = { width: 1280, height: 720 }
const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
const c = await b.newContext({ viewport: size, recordVideo: { dir: '/tmp', size }, locale: 'en-US' }), t0 = Date.now(), p = await c.newPage(), wait = (t) => p.waitForTimeout(t)
const mark = (n) => console.log(n, ((Date.now() - t0) / 1000).toFixed(1))
await p.goto(url); mark('title'); await wait(3000)
await p.locator('[data-do=country]').click(); await p.waitForFunction(() => city.realm()?.until > 0, null, { timeout: 30000 }); mark('country')
await p.evaluate(() => city.setSpeed(4)); await p.waitForFunction(() => city.realm().until > 768 * 14, null, { timeout: 80000 }); mark('grown')
const glide = (long, to) => p.evaluate(async ([long, to]) => {
  const e = city.eye, r = city.realm(), o = to === 'far' ? null : r.cities[to[0]], z1 = o ? to[1] : Math.min(innerWidth / (44 * 124), innerHeight / (36 * 104)), z0 = e.z, x0 = e.x, y0 = e.y, x1 = o ? o.x - r.x + 60 : 2728 - r.x, y1 = o ? o.y - r.y + 50 : 1872 - r.y
  const t0 = performance.now(), ease = (t) => t * t * (3 - 2 * t)
  for (let t = 0; t < 1;) { t = Math.min(1, (performance.now() - t0) / long); const k = ease(t), z = z0 * (z1 / z0) ** k, f = z1 === z0 ? k : (1 / z0 - 1 / z) / (1 / z0 - 1 / z1); e.z = e.tz = z; e.x = e.tx = x0 + (x1 - x0) * f; e.y = e.ty = y0 + (y1 - y0) * f; await new Promise(requestAnimationFrame) }
}, [long, to])
const best = (id) => p.evaluate((id) => { const r = city.realm(), k = r.staff.findIndex((m) => m.id === id); return r.cities.filter((c) => c.mayor === k && c.x > 900 && c.x < 4400 && c.y > 700 && c.y < 3000).sort((a, b) => b.people - a.people)[0]?.id }, id)
await p.evaluate(() => city.setSpeed(2)); const heart = await best('vico'), big = await best('orla')
mark('zoom'); await glide(6500, [heart, 6.6]); mark('heart'); await wait(2500); await glide(2500, [heart, 30]); mark('street'); await wait(1800)
await glide(4000, 'far'); await glide(4500, [big, 6.6]); mark('orla'); await wait(2500); await glide(3000, 'far'); await wait(1000); mark('end')
await c.close(); renameSync(await p.video().path(), out); await b.close()
