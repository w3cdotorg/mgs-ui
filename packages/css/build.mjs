// Concatenates tokens + base + every component stylesheet into dist/mgs.css,
// writes a minified copy and copies the fonts (with their licenses) next to them.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync, rmSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { transform } from 'lightningcss'

// Sources reference ../fonts (relative to src/); in dist the fonts folder sits next to the CSS.
const FONT_URL = /url\((['"]?)\.\.\/fonts\//g
const root = dirname(fileURLToPath(import.meta.url))
const check = process.argv.includes('--check')
const src = join(root, 'src')
const componentsDir = join(src, 'components')
const components = readdirSync(componentsDir)
  .filter((f) => f.endsWith('.css'))
  .sort()

const parts = [
  ['tokens.css', readFileSync(join(src, 'tokens.css'), 'utf8')],
  ['base.css', readFileSync(join(src, 'base.css'), 'utf8')],
  ...components.map((f) => [`components/${f}`, readFileSync(join(componentsDir, f), 'utf8')]),
]
const banner =
  '/*! @w3cdotorg/mgs-ui-css | MIT | Unofficial fan project, not affiliated with or endorsed by Konami. Fonts keep their own licenses (OFL 1.1; MGS1 Fonts by Andrew Gleeson and fonts by Steven Snape, CC BY-SA 4.0): see fonts/FONTS.md */\n'
// Sources reference ../fonts (from src/); dist sits next to fonts/.
const full =
  banner +
  parts
    .map(([name, css]) => `/* ---- ${name} ---- */\n${css}`)
    .join('\n')
    .replace(FONT_URL, 'url($1./fonts/')

// Parse everything: throws on invalid CSS (used as the package test).
const min = transform({ filename: 'mgs.css', code: Buffer.from(full), minify: true, errorRecovery: false })
for (const w of min.warnings) console.warn('[css warning]', w.message, w.loc)

// Every font the CSS points at must exist and be reachable from dist.
const fontRefs = [...full.matchAll(/url\((['"]?)([^'")]+\.woff2?)\1\)/g)].map((m) => m[2])
for (const ref of fontRefs) {
  if (!ref.startsWith('./fonts/')) throw new Error(`Font URL not rewritten for dist: ${ref}`)
  if (!existsSync(join(root, ref))) throw new Error(`Missing font file: ${ref}`)
}
if (fontRefs.length === 0) throw new Error('No font references found')

if (check) {
  console.log(`CSS OK: ${parts.length} files, ${components.length} component sheets`)
  process.exit(0)
}

const dist = join(root, 'dist')
rmSync(dist, { recursive: true, force: true })
mkdirSync(dist, { recursive: true })
writeFileSync(join(dist, 'mgs.css'), full)
writeFileSync(join(dist, 'mgs.min.css'), banner + min.code.toString())
writeFileSync(join(dist, 'tokens.css'), banner + parts[0][1].replace(FONT_URL, 'url($1./fonts/'))
cpSync(join(root, 'fonts'), join(dist, 'fonts'), { recursive: true })
console.log(`Built dist/mgs.css (${components.length} component sheets)`)
