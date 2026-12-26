// Films a scene of media/scenes/ picture by picture, always the same way:
//   PLAYWRIGHT=... [CHROMIUM=...] node media/shoot.mjs SCENE OUT [FROM TO]     OUT: .mp4, .webp (animated) or .png (picture FROM)
// A scene exports W, H, FPS, LENGTH (pictures), setup() and draw(g, picture).
import { createServer } from 'http'
import { createRequire } from 'module'
import { spawn } from 'child_process'
import { existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'fs'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright-core')
const [scene, out, from = 0, to] = process.argv.slice(2), root = new URL('..', import.meta.url).pathname
const type = (f) => (f.endsWith('.js') || f.endsWith('.mjs') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : 'application/octet-stream')
const server = createServer((q, r) => {
  const f = root + decodeURIComponent(q.url.split('?')[0])
  if (q.url === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!doctype html>') }
  if (!existsSync(f) || f.includes('..')) { r.writeHead(404); return r.end() }
  r.writeHead(200, { 'content-type': type(f) }); r.end(readFileSync(f))
}).listen(0, '127.0.0.1')
await new Promise((r) => server.on('listening', r))
const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), p = await b.newPage()
p.on('pageerror', (e) => { console.error(String(e)); process.exit(1) }); p.on('console', (m) => console.log(m.text()))
await p.goto(`http://127.0.0.1:${server.address().port}/`)
const s = await p.evaluate(async (scene) => {
  const m = (window.scene = await import(`/media/scenes/${scene}.js`)); await m.setup?.()
  window.c = document.createElement('canvas'); c.width = m.W; c.height = m.H; window.g = c.getContext('2d', { alpha: false })
  return { fps: m.FPS, length: m.LENGTH }
}, scene)
const first = +from, last = to === undefined ? s.length : +to, begin = await p.evaluate((n) => scene.start?.(n) ?? 0, first)
const shot = async (i, keep) => Buffer.from(await p.evaluate(async ([i, keep, kind]) => { await scene.draw(g, i); if (!keep) return ''; const d = c.toDataURL(kind, .95); return d.slice(d.indexOf(',') + 1) }, [i, keep, out.endsWith('.mp4') ? 'image/jpeg' : 'image/png']), 'base64')
if (out.endsWith('.png')) { for (let i = begin; i < first; i++) await shot(i, false); writeFileSync(out, await shot(first, true)) } else {
  const dir = mkdtempSync('/tmp/shoot-'), mp4 = out.endsWith('.mp4')
  const args = mp4 ? ['-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', s.fps, '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', process.env.CRF || 16, '-pix_fmt', 'yuv420p', out]
    : ['-f', 'image2pipe', '-c:v', 'png', '-framerate', s.fps, '-i', '-', ...(process.env.WIDTH ? ['-vf', `scale=${process.env.WIDTH}:-2:flags=area`] : []), '-c:v', 'libwebp_anim', '-lossless', 0, '-q:v', process.env.Q || 60, '-compression_level', 6, '-loop', 0, out]
  const f = spawn('ffmpeg', ['-v', 'error', '-y', ...args.map(String)], { stdio: ['pipe', 'inherit', 'inherit'] })
  for (let i = begin; i < last; i++) { const d = await shot(i, i >= first); if (d.length && !f.stdin.write(d)) await new Promise((r) => f.stdin.once('drain', r)) }
  f.stdin.end(); await new Promise((r) => f.on('close', r)); rmSync(dir, { recursive: true })
}
await b.close(); server.close()
