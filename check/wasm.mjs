// The module that ships against the native port, which check/lockstep.py compares with the original.
//   node check/wasm.mjs YEARS SEED CITY...
// After every step: the hash of the check module equals the native one, and the whole memory of the city
// in the module that ships equals the one in the check module, byte by byte.
import { readFileSync } from 'fs'
import { spawnSync } from 'child_process'
import { AT, SIZE } from '../out/layout.mjs'

const here = new URL('..', import.meta.url).pathname
const open = async (f) => (await WebAssembly.instantiate(readFileSync(here + 'out/' + f))).instance.exports
const [years, seed, ...cities] = process.argv.slice(2)
const steps = Math.round(years * 768)
let wrong = 0, total = 0
for (const city of cities) {
  const file = readFileSync(city)
  const native = spawnSync(here + 'out/bloodopolis', [steps, seed, 1, city], { maxBuffer: 1 << 30, env: { NEWS: '0' } }).stdout.toString().split('\n')
  const side = async (f) => {
    const e = await open(f)
    e.__wasm_call_ctors?.()
    const c = e.blood_alloc(SIZE, 16) >>> 0, p = e.blood_alloc(file.length, 16) >>> 0
    new Uint8Array(e.memory.buffer, c, SIZE).fill(0)
    new Uint8Array(e.memory.buffer, p, file.length).set(file)
    e.city_start(c, 1000000000)
    e.city_load(c, 0, p, file.length)
    new Int32Array(e.memory.buffer, c + AT.next_random, 1)[0] = +seed
    return { e, c, bytes: () => Buffer.from(e.memory.buffer, c, SIZE) }
  }
  const ship = await side('city.wasm'), check = await side('check.wasm')
  let bad = ''
  for (let t = -1; t < steps && !bad; t++) {
    if (t >= 0) { ship.e.city_run(ship.c, 1, 1); check.e.city_run(check.c, 1, 1) }
    const h = BigInt.asUintN(64, check.e.city_hash(check.c)).toString(16).padStart(16, '0')
    if (`${t} ${h}` !== native[t + 1]) bad = `hash after step ${t}: ${h}, native ${native[t + 1]}`
    else if (!ship.bytes().equals(check.bytes())) bad = `memory after step ${t}`
    else total++
  }
  if (bad) { wrong++; console.log(city.split('/').pop(), 'DIFFERENT:', bad) }
}
console.log(`${cities.length - wrong} of ${cities.length} cities equal, ${total} states compared`)
process.exit(wrong ? 1 : 0)
