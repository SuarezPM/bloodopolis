// "Bring your mayor": a good one gets cities, a bad one is sent away.   node check/hire.mjs URL GOOD.wasm BAD.wasm...
import { createRequire } from 'module'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core')
const [url, good, ...bad] = process.argv.slice(2)
const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), p = await b.newPage({ viewport: { width: 1280, height: 800 }, locale: 'en-US' })
let wrong = 0
for (const f of [...bad, good]) {
  await p.goto(url); await p.waitForTimeout(300)
  const [c] = await Promise.all([p.waitForEvent('filechooser'), p.locator('[data-do=hire]').click()]); await c.setFiles(f)
  const said = await p.waitForFunction(() => /did not pass|one city in ten/.exec(document.getElementById('news').textContent)?.[0], null, { timeout: 20000 }).then((h) => h.jsonValue(), () => 'nothing')
  const ok = f === good ? said === 'one city in ten' : said === 'did not pass'; wrong += !ok
  console.log(f.split('/').pop(), '->', said, ok ? 'right' : 'WRONG')
}
await p.waitForTimeout(3000); console.log('cities of the guest:', await p.evaluate(() => city.realm().cities.filter((c) => c.mayor === 0).length))
await b.close(); process.exit(wrong ? 1 : 0)
