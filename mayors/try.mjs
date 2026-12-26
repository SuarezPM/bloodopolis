// Lets mayors govern, and tells how it went:  node mayors/try.mjs [--years 30] [--lands 6] [--picture] NAME...
// Every mayor gets the same lands and $200,000. The ranking is by people at the end, over all lands.
import { readFileSync, writeFileSync } from 'fs'
import { AT, SIZE } from '../out/layout.mjs'
const here = new URL('..', import.meta.url).pathname, argv = process.argv.slice(2), opt = { years: 30, lands: 6 }
const names = []
while (argv.length) { const a = argv.shift(); a === '--picture' ? (opt.picture = 1) : a.startsWith('--') ? (opt[a.slice(2)] = +argv.shift()) : names.push(a) }
const start = (f) => { const m = new WebAssembly.Module(readFileSync(here + f)); if (WebAssembly.Module.imports(m).length) throw Error('a mayor may import nothing'); const e = new WebAssembly.Instance(m).exports; e.__wasm_call_ctors?.(); return e }
const ORDERS = 4 + 64 * 24, all = []
for (const name of names) {
  const sum = { people: 0, peak: 0, score: 0, yes: 0, funds: 0, stopped: 0, ms: 0 }, each = []
  for (let land = 1; land <= opt.lands; land++) {
    const e = start('out/city.wasm'), g = start(`out/mayors/${name}.wasm`), a = (x, n) => { const p = x.blood_alloc(n, 16) >>> 0; new Uint8Array(x.memory.buffer, p, n).fill(0); return p }
    const c = a(e, SIZE), o = a(e, ORDERS), gc = a(g, SIZE), go = a(g, ORDERS), gn = a(g, 256), get = (f) => new Int32Array(e.memory.buffer, c + AT[f], 1)[0]
    e.city_start(c, land * 7919); e.city_generate(c, land * 7919, 0); new Int32Array(e.memory.buffer, c + AT.funds, 1)[0] = 200000
    let peak = 0, alive = true
    for (let month = 0; month < opt.years * 12; month++) {
      if (alive) try {
        const t = performance.now()
        new Uint8Array(g.memory.buffer, gc, SIZE).set(new Uint8Array(e.memory.buffer, c, SIZE)); new Int32Array(g.memory.buffer, go, 1)[0] = 0
        g.mayor(gc, go, gn, 64); new Uint8Array(e.memory.buffer, o, ORDERS).set(new Uint8Array(g.memory.buffer, go, ORDERS)); sum.ms += performance.now() - t
        e.city_obey(c, o)
      } catch (x) { alive = false; sum.stopped++; if (opt.lands < 3) console.log(String(x), 'in month', month) }
      e.city_run(c, 64, 4); peak = Math.max(peak, get('city_pop_last'))
    }
    each.push(get('city_pop_last')); sum.people += get('city_pop_last'); sum.peak += peak; sum.score += get('city_score'); sum.yes += get('city_yes'); sum.funds += get('funds')
    if (opt.picture && land < 3) { const p = a(e, 27120); e.city_save(c, p, 27120); writeFileSync(here + `out/${name}-${land}.cty`, new Uint8Array(e.memory.buffer, p, 27120)) }
  }
  const n = opt.lands
  all.push({ name, people: Math.round(sum.people / n), peak: Math.round(sum.peak / n), score: Math.round(sum.score / n), approval: Math.round(sum.yes / n), funds: Math.round(sum.funds / n), stopped: sum.stopped, ms_a_turn: +(sum.ms / n / opt.years / 12).toFixed(3), lands: each.join(' ') })
}
all.sort((a, b) => b.people - a.people); console.table(all)
