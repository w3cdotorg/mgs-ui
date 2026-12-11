import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

/** Regenerates src/generated/props.json (props tables) whenever Vite starts. */
function extractProps(): Plugin {
  return {
    name: 'mgs-extract-props',
    buildStart() {
      execFileSync(process.execPath, [fileURLToPath(new URL('./scripts/extract-props.mjs', import.meta.url))], {
        stdio: 'inherit',
      })
    },
  }
}

// Served from https://<user>.github.io/mgs-ui/ on GitHub Pages.
// Override with BASE_PATH=/ for a root deployment.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/mgs-ui/',
  plugins: [extractProps(), react()],
  resolve: {
    alias: {
      // Develop against the sources so the docs hot-reload library edits.
      '@w3cdotorg/mgs-ui/styles.css': fileURLToPath(new URL('./src/mgs-css-entry.css', import.meta.url)),
      '@w3cdotorg/mgs-ui': fileURLToPath(new URL('../../packages/react/src/index.ts', import.meta.url)),
    },
  },
})
