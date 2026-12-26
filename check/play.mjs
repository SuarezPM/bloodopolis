// Plays the page like a person and goes through the list "100 % playable".
//   PLAYWRIGHT=/path/to/playwright-core [CHROMIUM=/path/to/the/browser] node check/play.mjs [desktop|phone] [SECONDS at top speed] [FOLDER for pictures]
import { createServer } from 'http'
import { readFileSync, existsSync, mkdirSync } from 'fs'
import { createRequire } from 'module'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core')
const [kind = 'desktop', seconds = '20', shots = ''] = process.argv.slice(2)
const out = new URL('../out', import.meta.url).pathname
const server = createServer((q, r) => {
  const f = out + (q.url.split(/[?#]/)[0] === '/' ? '/index.html' : q.url.split(/[?#]/)[0])
  if (!existsSync(f)) { r.writeHead(404); return r.end() }
  r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); r.end(readFileSync(f))
}).listen(0, '127.0.0.1')
await new Promise((r) => server.on('listening', r))
const url = `http://127.0.0.1:${server.address().port}/`
const phone = kind === 'phone'
const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
const context = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 }, hasTouch: phone, isMobile: phone, deviceScaleFactor: phone ? 3 : 1, locale: 'en-US', acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] })
const page = await context.newPage(), errors = []; page.setDefaultTimeout(4000)
for (const p of [page]) { p.on('pageerror', (e) => errors.push(String(e))); p.on('console', (m) => m.type() === 'error' && errors.push(m.text())) }
let bad = 0, good = 0
const ok = (what, yes, more = '') => { yes ? good++ : bad++; if (!yes || process.env.ALL) console.log(yes ? 'ok  ' : 'FAIL', what, more) }
const shot = async (n) => { if (shots) { mkdirSync(shots, { recursive: true }); await page.screenshot({ path: `${shots}/${kind}-${n}.png` }) } }
const get = (f) => page.evaluate((f) => city.get(f), f), set = (f, v) => page.evaluate(([f, v]) => city.set(f, v), [f, v])
const act = (what, extra) => page.locator(`[data-do=${what}]${extra === undefined ? '' : `[data-with="${extra}"]`}`).first().click()
const menu = async (what) => { await page.locator('#menu').click(); await act(what) }
const at = (x, y) => page.evaluate(([x, y]) => [innerWidth / 2 + (x + .5 - city.eye.x) * city.eye.z, innerHeight / 2 + (y + .5 - city.eye.y) * city.eye.z], [x, y])
const tile = (x, y) => page.evaluate(([x, y]) => city.map()[x * 100 + y] & 1023, [x, y])
const pick = async (n) => page.evaluate((n) => [...document.getElementById('tools').children].find((b) => b.tool[0] === n).click(), n)
const look = async (x, y, z) => { await page.evaluate(([x, y, z]) => { const e = city.eye; e.x = e.tx = x; e.y = e.ty = y; e.z = e.tz = z }, [x, y, z]); await page.waitForTimeout(60) }
const cdp = await context.newCDPSession(page)
const touch = (type, ...points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) })
const press = async (a, b = a) => {
  const [x, y] = await at(...a), [u, v] = await at(...b)
  if (phone) { await touch('touchStart', [x, y]); await touch('touchMove', [(x + u) / 2, (y + v) / 2]); await touch('touchMove', [u, v]); await touch('touchEnd') } else { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move((x + u) / 2, (y + v) / 2); await page.mouse.move(u, v); await page.mouse.up() }
  await page.waitForTimeout(30)
}
const until = (f, arg, ms = 12000) => page.waitForFunction(f, arg, { timeout: ms }).then(() => true, () => false)

await page.goto(url); await page.waitForTimeout(400); await shot('title')
ok('the title is there', await page.locator('.box h1').count() === 1)
for (const [w, h] of [[360, 640], [390, 664], [390, 844], [844, 390], [820, 1180], [1366, 768], [1920, 1080]]) {
  await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(80)
  const wrong = await page.evaluate(() => {
    const all = [...document.querySelectorAll('#word,.lead,#isle,.first button,.more button,.fine')].map((e) => [e.id || e.textContent.slice(0, 20), e.getBoundingClientRect()])
    const out = all.filter(([, r]) => r.left < 0 || r.top < 0 || r.right > innerWidth + .5 || r.bottom > innerHeight + .5 || r.width < 40).map(([n]) => n + ' outside')
    all.forEach(([n, a], i) => all.slice(i + 1).forEach(([m, b]) => { if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) out.push(`${n} on ${m}`) }))
    return out
  })
  ok(`the title fits ${w}x${h}`, !wrong.length, wrong.join(', '))
}
await page.setViewportSize(phone ? { width: 390, height: 844 } : { width: 1280, height: 800 })
{ const people = () => page.evaluate(() => city.get('city_pop_last')), a = await people(); await page.waitForTimeout(4000); ok('the island of the title grows', (await people()) > a) }

// a new city, built by hand on flat land
await act('fresh'); await act('level', 1); await shot('new'); await act('found')
ok('medium level has $10,000', (await get('funds')) === 10000 && (await get('level')) === 1)
ok('every speed can be pressed', await page.evaluate(() => [...document.querySelectorAll('#speeds button,#menu,#rci')].every((b) => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && b.contains(document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2)) })))
await page.evaluate(() => city.setSpeed(0))
await page.evaluate(() => { const m = city.map(); for (let x = 40; x < 80; x++) for (let y = 30; y < 60; y++) m[x * 100 + y] = 0 }) // room for what follows
await set('funds', 200000)
await look(phone ? 52 : 58, 44, phone ? 16 : 20)
const before = await get('funds')
await pick(13); await press([44, 36]); ok('coal plant', (await tile(44, 36)) === 750 && (await get('funds')) === before - 3000)
await pick(9); await press([43, 40], [62, 40]); ok('a road drawn in one line', (await tile(50, 40)) === 66 && (await tile(62, 40)) === 66)
await press([62, 40], [58, 47]); ok('a road around a corner', (await tile(58, 45)) === 67 || (await tile(60, 40)) >= 66)
await pick(6); await press([43, 39], [43, 42]); ok('a power line, also over the road', (await tile(43, 41)) >= 208 && (await tile(43, 41)) <= 222 && [77, 78].includes(await tile(43, 40)))
await pick(0); for (const x of [45, 48, 51, 54]) await press([x, 42]); ok('homes', (await tile(45, 42)) === 244 && (await tile(54, 42)) === 244)
await pick(1); await press([57, 42]); await press([60, 42]); ok('shops', (await tile(60, 42)) === 427)
await pick(2); for (const x of [48, 51, 54, 57]) await press([x, 38]); ok('industry', (await tile(51, 38)) === 616)
await pick(3); await press([45, 50]); await pick(4); await press([49, 50]); ok('fire and police', (await tile(45, 50)) === 765 && (await tile(49, 50)) === 774)
await pick(10); await press([53, 50]); await pick(14); await press([58, 50]); ok('stadium and nuclear plant', (await tile(53, 50)) === 784 && (await tile(58, 50)) === 816)
await pick(11); await press([45, 54], [47, 55]); ok('parks', (await tile(46, 55)) >= 40)
await pick(8); await press([44, 57], [60, 57]); ok('rails', (await tile(50, 57)) === 226)
await pick(7); await press([46, 57]); ok('the bulldozer', (await tile(46, 57)) === 0)
await press([60, 42]); ok('the bulldozer on a zone', (await tile(60, 42)) >= 860 || (await tile(60, 42)) === 0)
await shot('built')
await pick(5); await press([49, 50]); ok('what is this', (await page.locator('.box h2').textContent()) === 'Police station'); await act('close')
await set('funds', 3); const poor = await tile(66, 44); await pick(0); await press([53, 54]); ok('no money, no building', (await tile(53, 54)) === 0)
ok('and it says so', (await page.locator('#news').textContent()).includes('Not enough money'))
await set('funds', 50000); await pick(-1)
await page.evaluate(() => city.setSpeed(4))
ok('people come', await until(() => city.get('city_pop_last') > 500), await get('city_pop_last'))
await page.evaluate(() => city.setSpeed(0))

// money
await page.locator('#rci').click(); await shot('budget')
await page.locator('#taxes').fill('14'); ok('taxes', (await get('city_tax')) === 14)
await page.locator('[data-part="0"]').fill('0'); ok('no money for roads', (await get('road_effect')) === ((await get('road_fund')) > 0 ? 0 : 32))
await page.locator('[data-part="0"]').fill('100'); await act('auto'); await act('go')
await page.evaluate(() => city.setSpeed(4))
ok('the budget asks at the end of the year', await until(() => !document.getElementById('panel').hidden && document.getElementById('taxes')))
await act('auto'); await act('go')
await page.evaluate(() => city.setSpeed(0))

// every layer and window
for (let i = 1; i <= 10; i++) { await page.locator('#layers select').selectOption({ index: i }); await page.waitForTimeout(60); if (i === 1 || i === 9) await shot('layer' + i) }
await page.locator('#layers select').selectOption({ index: 0 })
await menu('people'); await shot('people'); ok('opinion', (await page.locator('.box td').count()) > 10); await act('close')
await menu('graphs'); await act('graphs', 120); await shot('graphs'); ok('graphs', (await page.locator('.box polyline').count()) === 6); await act('close')

// disasters by hand
await page.evaluate(() => { city.flag('disasters', 0); city.set('pollution_max_x', 50) })
const signs = [() => [...city.map()].some((v) => (v & 1023) >= 56 && (v & 1023) < 64), () => [...city.map()].some((v) => (v & 1023) >= 48 && (v & 1023) < 52), () => [...city.sprites()].some((s) => s.kind === 6),
  () => [...city.map()].some((v) => (v & 1023) >= 44 && (v & 1023) < 48), () => [...city.sprites()].some((s) => s.kind === 5), () => [...city.map()].some((v) => (v & 1023) === 52)]
for (let i = 0; i < 6; i++) {
  let seen = false
  for (let k = 0; k < 12 && !seen; k++) { await menu('disasters'); await act('disaster', i); seen = await page.evaluate(signs[i]); if (i === 5) break }
  ok('disaster ' + i, seen); if (i === 4) { await page.evaluate(() => city.setSpeed(2)); await page.waitForTimeout(500); await shot('monster'); await page.evaluate(() => city.setSpeed(0)) }
}

// keeping
const same = () => page.evaluate(() => { let h = 0; for (const b of city.saved()) h = (h * 31 + b) | 0; return h })
await page.evaluate(() => city.setSpeed(0))
const old = await same(), funds = await get('funds')
await page.locator('#menu').click()
const [file] = await Promise.all([page.waitForEvent('download'), act('save')]); const path = await file.path()
ok('a file of 27,120 bytes', readFileSync(path).length === 27120)
await act('link'); await page.waitForTimeout(200); const link = await page.evaluate(() => navigator.clipboard.readText())
ok('a link', link.includes('#') && link.length < 30000, link.length)
const guest = await context.newPage(); await guest.goto(link); await guest.waitForTimeout(800)
ok('the link opens the same city', (await guest.evaluate(() => city.get('funds'))) === funds); await guest.close()
await page.bringToFront()
const mapHash = () => page.evaluate(() => { let h = 0; for (const v of city.map()) h = (h * 31 + (v & 0x7fff)) | 0; return h })
const m0 = await mapHash()
await page.evaluate(() => dispatchEvent(new Event('x')))
await page.locator('#menu').click()
const [chooser] = await Promise.all([page.waitForEvent('filechooser'), act('open')]); await chooser.setFiles(path); await page.waitForTimeout(100); await page.evaluate(() => city.setSpeed(0))
ok('the file opens again', (await get('funds')) === funds)
await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange', { bubbles: true })) }); await page.waitForTimeout(300)
const t = await get('city_time'); await page.reload(); await page.waitForTimeout(300); await act('resume'); await page.waitForTimeout(200)
ok('the browser remembers the city', Math.abs((await get('city_time')) - t) < 3 && (await get('funds')) > 0)

// scenarios
for (let i = 0; i < 8; i++) {
  await menu('title').catch(() => {}); await act('scenarios'); if (!i) await shot('scenarios'); await act('scenario', i)
  ok('scenario ' + i, (await until((i) => city.get('scenario') === i + 1 && document.getElementById('panel').hidden, i, 4000)) && (await get('city_time')) > 1)
}
const won = async (yes) => {
  await page.evaluate((yes) => { city.setSpeed(0); city.set('score_type', 5); city.set('score_wait', 1); city.set('city_score', yes ? 900 : 100); city.flag('disasters', 0) }, yes)
  await page.evaluate(() => city.setSpeed(2))
  const seen = await until(() => !document.getElementById('panel').hidden); const s = await page.locator('.box h2').textContent(); await shot(yes ? 'won' : 'lost'); await act('close'); return seen && s
}
ok('a scenario can be won', (await won(true) || '').includes('key')); ok('and lost', (await won(false) || '').includes('failed'))

// moving
await look(60, 50, 20)
if (phone) {
  await touch('touchStart', [150, 400], [250, 400]); await touch('touchMove', [100, 400], [300, 400]); await touch('touchEnd'); await page.waitForTimeout(500)
  ok('two fingers zoom', (await page.evaluate(() => city.eye.z)) > 30)
  const x = await page.evaluate(() => city.eye.x); await touch('touchStart', [200, 400]); await touch('touchMove', [100, 400]); await touch('touchEnd'); await page.waitForTimeout(300); ok('one finger moves', (await page.evaluate(() => city.eye.x)) > x + 1)
} else {
  await page.mouse.move(640, 400); await page.mouse.wheel(0, -400); await page.waitForTimeout(500); ok('the wheel zooms', (await page.evaluate(() => city.eye.z)) > 26)
  const x = await page.evaluate(() => city.eye.x); await page.keyboard.down('ArrowRight'); await page.waitForTimeout(400); await page.keyboard.up('ArrowRight'); ok('arrow keys move', (await page.evaluate(() => city.eye.x)) > x)
  await page.keyboard.press('Space'); await page.keyboard.press('r'); ok('keys choose tools', await page.evaluate(() => document.querySelector('#tools .on').tool[0] === 9))
}

// top speed
await page.evaluate(() => { city.flag('disasters', 1); city.setSpeed(4) })
const y0 = await get('city_time'), t0 = Date.now()
while (Date.now() - t0 < +seconds * 1000) { await page.waitForTimeout(1000); await page.evaluate(() => { if (!document.getElementById('panel').hidden) { document.querySelector('[data-do=go],[data-do=close]').click(); city.setSpeed(4) } }) }
await shot('later')
ok('no error', !errors.length, errors.slice(0, 3).join(' | '))
console.log(`${kind}: ${good} right, ${bad} wrong; ${(((await get('city_time')) - y0) / 48).toFixed(0)} game years at top speed in ${seconds} s`)
await browser.close(); server.close(); process.exit(bad ? 1 : 0)
