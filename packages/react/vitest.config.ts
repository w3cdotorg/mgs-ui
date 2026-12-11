import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./vitest.setup.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/__tests__/**', 'src/exports-*.ts', 'src/index.ts', 'src/core.ts'],
      reporter: ['text-summary', 'html', 'lcov'],
    },
  },
})
