import * as React from 'react'
import {
  MGS_THEMES,
  type MgsTheme,
  Panel,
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
import { GROUP_ORDER, type Demo } from './registry'
import { CodeBlock } from './code-block'

const THEME_KEY = 'mgs-ui:theme'

function readInitialTheme(): MgsTheme {
  const fromHash = new URLSearchParams(location.hash.split('?')[1] ?? '').get('theme')
  const stored = fromHash ?? localStorage.getItem(THEME_KEY)
  return MGS_THEMES.some((t) => t.value === stored) ? (stored as MgsTheme) : 'mgs1'
}

export function App() {
  const [theme, setTheme] = React.useState<MgsTheme>(readInitialTheme)
  const [sound, setSound] = React.useState(false)

  React.useEffect(() => {
    // Theme lives on <html> so portalled overlays inherit it too.
    document.documentElement.setAttribute('data-mgs-theme', theme)
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  return (
    <SoundProvider enabled={sound} onEnabledChange={setSound}>
      <div className="docs mgs-crt">
        <Header theme={theme} onThemeChange={setTheme} sound={sound} onSoundChange={setSound} />
        <div className="docs-body">
          <Sidebar />
          <main className="docs-main">
            <Hero theme={theme} />
            {GROUP_ORDER.map((group) => {
              const demos = allDemos.filter((d) => d.group === group)
              if (demos.length === 0) return null
              return (
                <section key={group} className="docs-group" aria-labelledby={`group-${group}`}>
                  <h2 id={`group-${group}`} className="docs-group-title mgs-label">
                    {group}
                  </h2>
                  {demos.map((demo) => (
                    <DemoSection key={demo.id} demo={demo} />
                  ))}
                </section>
              )
            })}
            <Footer />
          </main>
        </div>
      </div>
    </SoundProvider>
  )
}

function Header({
  theme,
  onThemeChange,
  sound,
  onSoundChange,
}: {
  theme: MgsTheme
  onThemeChange: (t: MgsTheme) => void
  sound: boolean
  onSoundChange: (on: boolean) => void
}) {
  const { play } = useSound()
  return (
    <header className="docs-header">
      <a className="docs-brand mgs-display" href="#top">
        <span className="docs-brand-mark" aria-hidden="true" />
        mgs-ui
        <span className="docs-brand-tag">fan-made</span>
      </a>
      <div className="docs-header-controls">
        <label className="docs-control">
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
                  {t.label} <span className="mgs-muted">({t.year})</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </label>
        <label className="docs-control">
          <span className="mgs-label docs-control-label">Sound</span>
          <Switch checked={sound} onCheckedChange={onSoundChange} aria-label="Sound effects" />
        </label>
        <a className="docs-link" href="https://github.com/w3cdotorg/mgs-ui">
          GitHub
        </a>
      </div>
    </header>
  )
}

function Sidebar() {
  return (
    <nav className="docs-sidebar" aria-label="Components">
      {GROUP_ORDER.map((group) => {
        const demos = allDemos.filter((d) => d.group === group)
        if (demos.length === 0) return null
        return (
          <div key={group} className="docs-nav-group">
            <div className="docs-nav-title mgs-label">{group}</div>
            <ul>
              {demos.map((d) => (
                <li key={d.id}>
                  <a href={`#${d.id}`} data-mgs-sound="cursor">
                    {d.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </nav>
  )
}

function Hero({ theme }: { theme: MgsTheme }) {
  const meta = MGS_THEMES.find((t) => t.value === theme)!
  return (
    <section className="docs-hero" id="top">
      <Panel glow title="Mission briefing">
        <h1 className="docs-hero-title mgs-display">Tactical espionage UI kit</h1>
        <p className="docs-hero-text">
          {allDemos.length} React 19 components and a framework-free CSS kit, inspired by the menus,
          codec screens and HUDs of the <em>Metal Gear Solid</em> series. Switch the era with the
          <strong> Game </strong> menu: now showing <span className="mgs-label">{meta.label}</span>{' '}
          <span className="mgs-muted">— {meta.description}</span>.
        </p>
        <CodeBlock
          code={`npm install @w3cdotorg/mgs-ui

import '@w3cdotorg/mgs-ui/styles.css'
import { ThemeRoot, Panel, Button } from '@w3cdotorg/mgs-ui'

<ThemeRoot theme="${theme}">
  <Panel title="Mission"><Button>Start</Button></Panel>
</ThemeRoot>`}
        />
      </Panel>
    </section>
  )
}

function DemoSection({ demo }: { demo: Demo }) {
  return (
    <article className="docs-demo" id={demo.id} aria-labelledby={`${demo.id}-title`}>
      <header className="docs-demo-header">
        <h3 id={`${demo.id}-title`} className="mgs-display docs-demo-title">
          {demo.name}
        </h3>
        <p className="mgs-dim docs-demo-desc">{demo.description}</p>
      </header>
      <div className="docs-demo-stage">{demo.render()}</div>
      <CodeBlock code={demo.code} />
    </article>
  )
}

function Footer() {
  return (
    <footer className="docs-footer mgs-muted">
      <p>
        <strong>Unofficial fan project.</strong> <em>Metal Gear</em>, <em>Metal Gear Solid</em>,{' '}
        <em>Sons of Liberty</em> and <em>Snake Eater</em> are trademarks of Konami Digital
        Entertainment. mgs-ui is not affiliated with, sponsored or endorsed by Konami, and ships no
        logos, artwork, audio or other assets from the games: all visuals and sounds are original and
        synthesized in code. Fonts are under the SIL Open Font License 1.1.
      </p>
      <p>MIT licensed · Inspired by materia-ui.</p>
    </footer>
  )
}
