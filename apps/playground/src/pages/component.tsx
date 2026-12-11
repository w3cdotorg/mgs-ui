import * as React from 'react'
import { MGS_THEMES, Switch } from '@w3cdotorg/mgs-ui'
import { CodeBlock } from '../code-block'
import type { Demo } from '../registry'
import { orderedDemos } from '../site/nav'
import { PageTitle } from '../site/page-title'
import { PropsTables } from '../site/props-table'
import { RichText } from '../site/rich-text'
import { componentPath, href } from '../site/router'

/** Own component so each demo keeps its hooks and state to itself. */
function DemoStage({ demo }: { demo: Demo }) {
  return <>{demo.render()}</>
}

export function ComponentPage({ demo }: { demo: Demo }) {
  const [compare, setCompare] = React.useState(false)
  const compareId = React.useId()
  const demos = orderedDemos()
  const index = demos.findIndex((d) => d.id === demo.id)
  const prev = index > 0 ? demos[index - 1] : undefined
  const next = index < demos.length - 1 ? demos[index + 1] : undefined
  // Toasts are rendered by a single viewport; three copies would triple every message.
  const comparable = !/Toaster|toast\(/.test(demo.code)

  return (
    <article>
      <PageTitle eyebrow={demo.group}>{demo.name}</PageTitle>
      <p className="docs-lead">
        <RichText text={demo.description} />
      </p>

      <section className="docs-section" aria-labelledby="demo-heading">
        <div className="docs-demo-bar">
          <h2 id="demo-heading" className="docs-h2 mgs-display">
            Demo
          </h2>
          {comparable && (
            <label className="docs-control" htmlFor={compareId}>
              <span className="mgs-label docs-control-label">Compare eras</span>
              <Switch id={compareId} checked={compare} onCheckedChange={setCompare} />
            </label>
          )}
        </div>
        {compare && comparable ? (
          <div className="docs-compare">
            {MGS_THEMES.map((t) => (
              <div key={t.value} className="docs-compare-col">
                <p className="docs-compare-label mgs-label">{t.label}</p>
                <div data-mgs-theme={t.value} className="mgs-root docs-demo-stage">
                  <DemoStage key={`${demo.id}-${t.value}`} demo={demo} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="docs-demo-stage">
            <DemoStage key={demo.id} demo={demo} />
          </div>
        )}
      </section>

      <section className="docs-section" aria-labelledby="usage-heading">
        <h2 id="usage-heading" className="docs-h2 mgs-display">
          Usage
        </h2>
        <CodeBlock code={demo.code} label={`${demo.name} usage`} />
      </section>

      <PropsTables demo={demo} />

      <nav className="docs-pager" aria-label="Previous and next component">
        {prev ? (
          <a className="docs-pager-link" href={href(componentPath(prev.id))} rel="prev">
            <span className="mgs-label">← Previous</span>
            <span>{prev.name}</span>
          </a>
        ) : (
          <span />
        )}
        {next ? (
          <a className="docs-pager-link docs-pager-link--next" href={href(componentPath(next.id))} rel="next">
            <span className="mgs-label">Next →</span>
            <span>{next.name}</span>
          </a>
        ) : (
          <span />
        )}
      </nav>
    </article>
  )
}
