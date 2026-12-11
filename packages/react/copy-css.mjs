// Copies the built CSS kit (and fonts) into dist so `@w3cdotorg/mgs-ui/styles.css` works.
import { cpSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

const require = createRequire(import.meta.url)
const cssDist = join(dirname(require.resolve('@w3cdotorg/mgs-ui-css/package.json')), 'dist')
cpSync(join(cssDist, 'mgs.css'), 'dist/mgs.css')
cpSync(join(cssDist, 'fonts'), 'dist/fonts', { recursive: true })
console.log('Copied mgs.css + fonts into dist/')
