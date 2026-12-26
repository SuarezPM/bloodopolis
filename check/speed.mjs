// City-years per second of the module that ships, on one thread, without any hashing.  node check/speed.mjs YEARS CITY...
import { readFileSync } from 'fs'
import { SIZE } from '../out/layout.mjs'
const e = (await WebAssembly.instantiate(readFileSync(new URL('../out/city.wasm', import.meta.url)))).instance.exports
const [years, ...cities] = process.argv.slice(2)
let ms = 0
for (const f of cities) {
  const file = readFileSync(f), c = e.blood_alloc(SIZE, 16) >>> 0, p = e.blood_alloc(file.length, 16) >>> 0
  new Uint8Array(e.memory.buffer, c, SIZE).fill(0); new Uint8Array(e.memory.buffer, p, file.length).set(file)
  e.city_start(c, 1); e.city_load(c, 0, p, file.length); e.city_run(c, 768, 1)
  const t = performance.now(); e.city_run(c, 768 * years, 4); ms += performance.now() - t
}
console.log(JSON.stringify({ cities: cities.length, years: +years, ms_per_city_year: +(ms / cities.length / years).toFixed(3), city_bytes: SIZE }))
