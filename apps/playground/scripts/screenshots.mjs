// Renders the README screenshots and the social card from the docs site itself.
//
//   node scripts/screenshots.mjs [baseUrl]
//
// Without a URL it starts a temporary Vite dev server. Writes:
//   docs/screenshots/{mgs1,mgs2,mgs3}.png   1280x800 @2x, home page in each era
//   apps/playground/public/og.png           1200x630, the #/og composition (Open Graph)
//   docs/social-preview.png                 1280x640, same composition (GitHub social preview)
//
// Needs Playwright with a Chromium build (not a dependency of this repo):
// it is resolved from the playground, or from a global install via NODE_PATH.
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const appRoot = join(here, '..')
const repoRoot = join(appRoot, '../..')
const shotsDir = join(repoRoot, 'docs/screenshots')
const ogFile = join(appRoot, 'public/og.png')
const socialFile = join(repoRoot, 'docs/social-preview.png')
const THEMES = ['mgs1', 'mgs2', 'mgs3']

const require = createRequire(import.meta.url)
let chromium
try {
  ;({ chromium } = require('playwright'))
} catch {
  console.error(
    '[screenshots] Playwright is not installed. Run: npx playwright install chromium (or install it globally).',
  )
  process.exit(1)
}

let baseUrl = process.argv[2]
let server
if (!baseUrl) {
  const { createServer } = await import('vite')
  server = await createServer({
    root: appRoot,
    configFile: join(appRoot, 'vite.config.ts'),
    server: { port: 0 },
    logLevel: 'warn',
  })
  await server.listen()
  const address = server.httpServer.address()
  baseUrl = `http://localhost:${address.port}${server.config.base}`
}
if (!baseUrl.endsWith('/')) baseUrl += '/'

const browser = await chromium.launch()
try {
  mkdirSync(shotsDir, { recursive: true })
  const ready = async (page) => {
    await page.waitForSelector('[data-page-title], .docs-og')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(400)
  }

  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 })
  for (const theme of THEMES) {
    const page = await context.newPage()
    await page.goto(`${baseUrl}#/?theme=${theme}`)
    await ready(page)
    await page.screenshot({ path: join(shotsDir, `${theme}.png`) })
    await page.close()
    console.log(`[screenshots] docs/screenshots/${theme}.png`)
  }
  await context.close()

  // The card fills the viewport, so each target is just a viewport size.
  for (const [file, width, height, label] of [
    [ogFile, 1200, 630, 'apps/playground/public/og.png'],
    [socialFile, 1280, 640, 'docs/social-preview.png'],
  ]) {
    const og = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
    await og.goto(`${baseUrl}#/og?theme=mgs1`)
    await ready(og)
    await og.screenshot({ path: file, clip: { x: 0, y: 0, width, height } })
    await og.close()
    console.log(`[screenshots] ${label}`)
  }
} finally {
  await browser.close()
  await server?.close()
}
