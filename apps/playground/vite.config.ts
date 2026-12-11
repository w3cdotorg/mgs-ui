import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// Served from https://<user>.github.io/mgs-ui/ on GitHub Pages.
// Override with BASE_PATH=/ for a root deployment.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/mgs-ui/',
  plugins: [react()],
  resolve: {
    alias: {
      // Develop against the sources so the playground hot-reloads library edits.
      '@w3cdotorg/mgs-ui/styles.css': fileURLToPath(new URL('./src/mgs-css-entry.css', import.meta.url)),
      '@w3cdotorg/mgs-ui': fileURLToPath(new URL('../../packages/react/src/index.ts', import.meta.url)),
    },
  },
})
