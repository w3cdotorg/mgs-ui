import * as React from 'react'
import { MGS_THEMES, type MgsTheme } from '@w3cdotorg/mgs-ui'
import { allDemos } from '../demos'

export type Route =
  | { page: 'home' }
  | { page: 'getting-started' }
  | { page: 'theming' }
  | { page: 'sounds' }
  | { page: 'component'; id: string }
  | { page: 'og' }
  | { page: 'not-found'; path: string }

export const GUIDES = [
  { path: '/', label: 'Overview', description: 'What mgs-ui is, the three eras and the component index.' },
  { path: '/getting-started', label: 'Getting started', description: 'Install, ThemeRoot and CSS-only usage.' },
  { path: '/theming', label: 'Theming', description: 'Design tokens of each era and how to override them.' },
  { path: '/sounds', label: 'Sounds', description: 'SoundProvider, useSound and the synthesized effects.' },
] as const

export function href(path: string): string {
  return `#${path}`
}
export function componentPath(id: string): string {
  return `/components/${id}`
}

interface ParsedHash {
  path: string
  theme: MgsTheme | null
  /** Legacy `#button` style anchor that should be rewritten. */
  redirect?: string
}

function parseHash(hash: string): ParsedHash {
  const raw = hash.replace(/^#/, '')
  const [pathPart, query = ''] = raw.split('?')
  const themeParam = new URLSearchParams(query).get('theme')
  const theme = MGS_THEMES.some((t) => t.value === themeParam) ? (themeParam as MgsTheme) : null
  let path = decodeURIComponent(pathPart)
  if (path === '' || path === 'top') return { path: '/', theme, redirect: path === 'top' ? '/' : undefined }
  if (!path.startsWith('/')) {
    // Old single-page anchors: #button -> #/components/button
    const target = allDemos.some((d) => d.id === path) ? componentPath(path) : '/'
    return { path: target, theme, redirect: target }
  }
  if (path.length > 1) path = path.replace(/\/+$/, '')
  return { path, theme }
}

function toRoute(path: string): Route {
  if (path === '/') return { page: 'home' }
  if (path === '/getting-started') return { page: 'getting-started' }
  if (path === '/theming') return { page: 'theming' }
  if (path === '/sounds') return { page: 'sounds' }
  if (path === '/og') return { page: 'og' }
  const match = /^\/components\/([a-z0-9-]+)$/.exec(path)
  if (match && allDemos.some((d) => d.id === match[1])) return { page: 'component', id: match[1] }
  return { page: 'not-found', path }
}

export function readLocation(): { path: string; route: Route; theme: MgsTheme | null } {
  const parsed = parseHash(window.location.hash)
  if (parsed.redirect !== undefined) {
    const query = parsed.theme ? `?theme=${parsed.theme}` : ''
    window.history.replaceState(null, '', `#${parsed.redirect}${query}`)
  }
  return { path: parsed.path, route: toRoute(parsed.path), theme: parsed.theme }
}

export function navigate(path: string) {
  window.location.hash = path
}

/** Subscribes to hash changes. `navCount` increases on every navigation after the first render. */
export function useRouter() {
  const [state, setState] = React.useState(() => ({ ...readLocation(), navCount: 0 }))
  React.useEffect(() => {
    const onChange = () => setState((prev) => ({ ...readLocation(), navCount: prev.navCount + 1 }))
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return state
}
