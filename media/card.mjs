// The card for links, 1280 by 640: the title of the game itself, without its buttons, when the city on the island has grown.
//   PLAYWRIGHT=... [CHROMIUM=...] node media/card.mjs OUT.png
import { createRequire } from 'module'
import { fileURLToPath } from 'url'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core')
const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
const p = await b.newPage({ viewport: { width: 1280, height: 640 }, locale: 'en-US' })
await p.addInitScript(() => { let s = 7; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647 }) // the same buildings and island every time
await p.goto('file://' + fileURLToPath(new URL('../out/index.html', import.meta.url)))
await p.addStyleTag({ content: '.first,.more,.fine,#live{display:none!important}.intro .box{grid-template-columns:53fr 47fr;column-gap:36px;row-gap:22px;padding-left:44px;padding-right:20px}.intro .lead{font-size:29px;max-width:none}' })
await p.evaluate(() => dispatchEvent(new Event('resize')))
await p.waitForFunction(() => city.get('city_year') >= 1915, null, { timeout: 60000 })
await p.screenshot({ path: process.argv[2] }); await b.close()
