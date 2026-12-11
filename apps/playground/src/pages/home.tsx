import { Badge, Button, MGS_THEMES, Panel } from '@w3cdotorg/mgs-ui'
import { CodeBlock } from '../code-block'
import { allDemos } from '../demos'
import { orderedGroups } from '../site/nav'
import { PageTitle } from '../site/page-title'
import { RichText } from '../site/rich-text'
import { componentPath, href } from '../site/router'
import { useTheme } from '../site/theme'

export function HomePage() {
  const { theme, setTheme } = useTheme()
  const current = MGS_THEMES.find((t) => t.value === theme)!
  return (
    <>
      <PageTitle eyebrow="Unofficial fan project">Tactical espionage UI kit</PageTitle>
      <p className="docs-lead">
        {allDemos.length} React 19 components and a framework-free CSS kit, inspired by the menus, codec screens and HUDs
        of the <em>Metal Gear Solid</em> series. Three eras, one API: pick a game and every component follows.
      </p>
      <div className="docs-hero-actions">
        <a className="mgs-button mgs-button--primary mgs-button--md" href={href('/getting-started')}>
          Get started
        </a>
        <a className="mgs-button mgs-button--default mgs-button--md" href={href(componentPath(allDemos[0]?.id ?? ''))}>
          Browse components
        </a>
      </div>
      <CodeBlock
        label="Install and first use"
        code={`npm install @w3cdotorg/mgs-ui

import '@w3cdotorg/mgs-ui/styles.css'
import { ThemeRoot, Panel, Button } from '@w3cdotorg/mgs-ui'

<ThemeRoot theme="${theme}">
  <Panel title="Mission"><Button>Start</Button></Panel>
</ThemeRoot>`}
      />

      <section className="docs-section" aria-labelledby="eras-heading">
        <h2 id="eras-heading" className="docs-h2 mgs-display">
          Three eras
        </h2>
        <p className="docs-note mgs-dim">
          Now showing <strong>{current.label}</strong>. Each card previews its own era; select one to switch the whole
          site.
        </p>
        <div className="docs-eras">
          {MGS_THEMES.map((t) => (
            <div key={t.value} data-mgs-theme={t.value} className="docs-era mgs-root">
              <Panel title={String(t.year)} glow={t.value === theme}>
                <h3 className="docs-era-title mgs-display">{t.label}</h3>
                <p className="docs-era-desc mgs-dim">{t.description}</p>
                <div className="docs-era-row">
                  <Button
                    variant={t.value === theme ? 'primary' : 'default'}
                    size="sm"
                    aria-pressed={t.value === theme}
                    onClick={() => setTheme(t.value)}
                  >
                    {t.value === theme ? 'Selected' : 'Switch'}
                  </Button>
                  <Badge>{t.value}</Badge>
                </div>
              </Panel>
            </div>
          ))}
        </div>
      </section>

      <section className="docs-section" aria-labelledby="index-heading">
        <h2 id="index-heading" className="docs-h2 mgs-display">
          Components
        </h2>
        {orderedGroups().map((group) => (
          <div key={group} className="docs-index-group">
            <h3 className="docs-h3 mgs-label">{group}</h3>
            <ul className="docs-index">
              {allDemos
                .filter((d) => d.group === group)
                .map((d) => (
                  <li key={d.id}>
                    <a className="docs-index-card" href={href(componentPath(d.id))} data-mgs-sound="cursor">
                      <span className="docs-index-name">{d.name}</span>
                      <span className="docs-index-desc">
                        <RichText text={d.description} />
                      </span>
                    </a>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  )
}
