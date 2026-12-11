import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => cleanup())
// jsdom lacks these
if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = () => {}
if (!('ResizeObserver' in globalThis)) {
  ;(globalThis as any).ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}
