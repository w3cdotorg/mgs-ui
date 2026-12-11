import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@w3cdotorg/mgs-ui/styles.css'
import './docs.css'
import { App } from './App'

// In source mode, pull every component stylesheet (build output bundles them in mgs.css).
import.meta.glob('../../../packages/css/src/components/*.css', { eager: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
