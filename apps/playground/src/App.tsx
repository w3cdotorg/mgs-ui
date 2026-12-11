import * as React from 'react'
import {
  Button,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  Kbd,
  MGS_THEMES,
  type MgsTheme,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SoundProvider,
  Switch,
  useSound,
} from '@w3cdotorg/mgs-ui'
import { allDemos } from './demos'
import { ComponentPage } from './pages/component'
import { GettingStartedPage } from './pages/getting-started'
import { HomePage } from './pages/home'
import { OgCard } from './pages/og'
import { SoundsPage } from './pages/sounds'
import { ThemingPage } from './pages/theming'
import { CommandPalette } from './site/command-palette'
import { Footer } from './site/footer'
import { PageTitle } from './site/page-title'
import { GUIDES, href, type Route, useRouter } from './site/router'
import { SidebarNav } from './site/sidebar'
import { persistTheme, storedTheme, ThemeContext } from './site/theme'

const SITE = 'mgs-ui'

function pageTitle(route: Route): string {
  switch (route.page) {
    case 'home':
      return `${SITE} · tactical espionage UI kit (fan-made)`
    case 'component':
      return `${allDemos.find((d) => d.id === route.id)?.name ?? 'Component'} · ${SITE}`
    case 'not-found':
      return `Not found · ${SITE}`
    case 'og':
      return SITE
    default:
      return `${GUIDES.find((g) => g.path === `/${route.page}`)?.label ?? route.page} · ${SITE}`
  }
}

export function App() {
  const router = useRouter()
  const { route, path, navCount } = router
  const [theme, setThemeState] = React.useState<MgsTheme>(() => router.theme ?? storedTheme())
  const [sound, setSound] = React.useState(false)
  const [paletteOpen, setPaletteOpen] = React.useState(false)
  const [menuOpen, setMenuOpen] = React.useState(false)
  const mainRef = React.useRef<HTMLElement | null>(null)

  // A `?theme=` in the URL wins when navigating to it.
  React.useEffect(() => {
    if (router.theme) setThemeState(router.theme)
  }, [router.theme, navCount])

  // The era lives on <html> so portalled overlays inherit it too.
  React.useLayoutEffect(() => {
    document.documentElement.setAttribute('data-mgs-theme', theme)
    persistTheme(theme)
  }, [theme])

  const setTheme = React.useCallback((next: MgsTheme) => {
    setThemeState(next)
    // Drop a stale ?theme= so a reload keeps the user's choice.
    const [hashPath, query] = window.location.hash.split('?')
    if (query) window.history.replaceState(null, '', hashPath || '#/')
  }, [])

  React.useEffect(() => {
    document.title = pageTitle(route)
  }, [route])

  // After each navigation: close menus, go to the top and move focus to the page heading.
  React.useEffect(() => {
    if (navCount === 0) return
    setMenuOpen(false)
    setPaletteOpen(false)
    window.scrollTo(0, 0)
    mainRef.current?.querySelector<HTMLElement>('[data-page-title]')?.focus({ preventScroll: true })
  }, [navCount, path])

  // Ctrl/⌘+K opens the command palette.
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((open) => !open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const themeContext = React.useMemo(() => ({ theme, setTheme }), [theme, setTheme])

  if (route.page === 'og') {
    return (
      <ThemeContext.Provider value={themeContext}>
        <OgCard />
      </ThemeContext.Provider>
    )
  }

  return (
    <ThemeContext.Provider value={themeContext}>
      <SoundProvider enabled={sound} onEnabledChange={setSound}>
        <div className="docs mgs-crt">
          <a
            className="docs-skip"
            href="#main"
            onClick={(e) => {
              e.preventDefault()
              mainRef.current?.focus()
            }}
          >
            Skip to content
          </a>
          <Header
            theme={theme}
            onThemeChange={setTheme}
            sound={sound}
            onSoundChange={setSound}
            onOpenPalette={() => setPaletteOpen(true)}
            onOpenMenu={() => setMenuOpen(true)}
          />
          <div className="docs-body">
            <aside className="docs-sidebar">
              <SidebarNav currentPath={path} label="Documentation" />
            </aside>
            <main id="main" className="docs-main" ref={mainRef} tabIndex={-1}>
              <Page route={route} />
              <Footer />
            </main>
          </div>
          <Drawer open={menuOpen} onOpenChange={setMenuOpen}>
            <DrawerContent side="left" className="docs-drawer">
              <DrawerTitle className="mgs-label docs-drawer-title">Menu</DrawerTitle>
              <DrawerDescription className="mgs-sr-only">Guides and components</DrawerDescription>
              <SidebarNav currentPath={path} label="Documentation menu" onNavigate={() => setMenuOpen(false)} />
            </DrawerContent>
          </Drawer>
          <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
        </div>
      </SoundProvider>
    </ThemeContext.Provider>
  )
}

function Page({ route }: { route: Route }) {
  switch (route.page) {
    case 'home':
      return <HomePage />
    case 'getting-started':
      return <GettingStartedPage />
    case 'theming':
      return <ThemingPage />
    case 'sounds':
      return <SoundsPage />
    case 'component': {
      const demo = allDemos.find((d) => d.id === route.id)
      return demo ? <ComponentPage key={demo.id} demo={demo} /> : <NotFound path={route.id} />
    }
    case 'not-found':
      return <NotFound path={route.path} />
    default:
      return null
  }
}

function NotFound({ path }: { path: string }) {
  return (
    <>
      <PageTitle eyebrow="Signal lost">Page not found</PageTitle>
      <p className="docs-lead">
        Nothing at <code>{path}</code>. Head back to the <a href={href('/')}>overview</a> or search with <Kbd>Ctrl</Kbd>{' '}
        <Kbd>K</Kbd>.
      </p>
    </>
  )
}

function Header({
  theme,
  onThemeChange,
  sound,
  onSoundChange,
  onOpenPalette,
  onOpenMenu,
}: {
  theme: MgsTheme
  onThemeChange: (t: MgsTheme) => void
  sound: boolean
  onSoundChange: (on: boolean) => void
  onOpenPalette: () => void
  onOpenMenu: () => void
}) {
  const { play } = useSound()
  return (
    <header className="docs-header">
      <div className="docs-header-start">
        <Button className="docs-menu-button" size="sm" onClick={onOpenMenu} aria-haspopup="dialog">
          Menu
        </Button>
        <a className="docs-brand mgs-display" href={href('/')} aria-label="mgs-ui home">
          <span className="docs-brand-mark" aria-hidden="true" />
          mgs-ui
          <span className="docs-brand-tag">fan-made</span>
        </a>
      </div>
      <div className="docs-header-controls">
        <button
          type="button"
          className="docs-search-button"
          onClick={onOpenPalette}
          aria-keyshortcuts="Control+K Meta+K"
        >
          <span>Search</span>
          <span className="docs-search-keys" aria-hidden="true">
            <Kbd>Ctrl</Kbd>
            <Kbd>K</Kbd>
          </span>
        </button>
        <div className="docs-control">
          <span className="mgs-label docs-control-label" id="theme-label">
            Game
          </span>
          <Select
            value={theme}
            onValueChange={(v) => {
              onThemeChange(v as MgsTheme)
              play('confirm')
            }}
          >
            <SelectTrigger aria-labelledby="theme-label" className="docs-theme-trigger">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MGS_THEMES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label} <span className="mgs-dim">({t.year})</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="docs-control">
          <span className="mgs-label docs-control-label" aria-hidden="true">
            Sound
          </span>
          <Switch checked={sound} onCheckedChange={onSoundChange} aria-label="Sound effects" />
        </div>
        <a className="docs-link" href="https://github.com/w3cdotorg/mgs-ui">
          GitHub
        </a>
      </div>
    </header>
  )
}
