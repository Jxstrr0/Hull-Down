// Draws the start screen's picture, the link preview and the app icons, from
// the game itself. Run by hand after the 3D or the colours change; the files
// are committed. Needs Playwright and Python with Pillow.
//   node art/pictures/make.mjs
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { createServer } from 'vite'

const { chromium } = createRequire(import.meta.url)('playwright')
const root = new URL('../../', import.meta.url).pathname
const icon = readFileSync(`${root}public/icons/icon.svg`, 'utf8')
const font = readFileSync(`${root}node_modules/@fontsource/big-shoulders-stencil/files/big-shoulders-stencil-latin-800-normal.woff2`).toString('base64')

const server = await createServer({ root, server: { port: 8125, host: '127.0.0.1' }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] })

async function hero(width, height, look) {
  const page = await browser.newPage({ viewport: { width, height } })
  page.on('pageerror', (e) => console.log(e.message))
  await page.goto(`http://127.0.0.1:8125/art/pictures/hero.html?${new URLSearchParams(look)}`)
  await page.waitForFunction(() => document.title === 'drawn', null, { timeout: 40000 })
  const shot = await page.screenshot()
  await page.close()
  return shot
}

/** Pillow does the squeezing: sizes and formats in one place. */
function save(png, file, size) {
  execFileSync('python3', ['-c', `
import sys, io
from PIL import Image
im = Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB')
size = ${size ? `(${size}, ${size})` : 'None'}
if size: im = im.resize(size, Image.LANCZOS)
f = sys.argv[1]
im.save(f, **({'quality': 80, 'method': 6} if f.endswith('webp') else {'quality': 86, 'progressive': True} if f.endswith('jpg') else {}))
`, root + file], { input: png })
}

save(await hero(860, 960, { fov: 38, ly: -0.55 }), 'src/assets/start-range.webp')

const range = (await hero(1200, 630, { fov: 21, cx: -16.5, cz: 9.5, lx: -1.5, ly: 0.75 })).toString('base64')
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(`<style>@font-face{font-family:S;src:url(data:font/woff2;base64,${font})}
body{margin:0;background:url(data:image/png;base64,${range})}
div{position:absolute;inset:0;background:linear-gradient(transparent 45%,#272d1f 100%)}
h1{position:absolute;left:52px;bottom:26px;margin:0;font:800 212px/1 S;color:#eeebdd;text-transform:uppercase}</style><div></div><h1>Hull Down</h1>`)
await page.evaluate(() => document.fonts.ready)
save(await page.screenshot(), 'public/og.jpg')

// The square ones have no rounded corners: the phone rounds them itself.
const square = icon.replace(/ rx="\d+"/, '')
const maskable = square.replace('<g>', '<g transform="translate(6.4 6.4) scale(0.8)">')
for (const [art, file, size] of [[square, 'apple-touch-icon', 180], [icon, 'icon-192', 192], [icon, 'icon-512', 512], [maskable, 'icon-maskable-512', 512]]) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(`<style>body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${art}`)
  await page.screenshot({ path: `${root}public/icons/${file}.png`, omitBackground: true })
}
await browser.close()
await server.close()
