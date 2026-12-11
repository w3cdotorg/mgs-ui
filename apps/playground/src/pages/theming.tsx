import * as React from 'react'
import { MGS_THEMES } from '@w3cdotorg/mgs-ui'
import { CodeBlock } from '../code-block'
import { PageTitle } from '../site/page-title'
import { useTheme } from '../site/theme'

const TOKEN_GROUPS: Array<{ title: string; tokens: string[] }> = [
  {
    title: 'Grounds and surfaces',
    tokens: ['--mgs-bg', '--mgs-surface', '--mgs-surface-2', '--mgs-surface-hover', '--mgs-overlay'],
  },
  { title: 'Lines', tokens: ['--mgs-line', '--mgs-line-strong', '--mgs-frame'] },
  { title: 'Ink', tokens: ['--mgs-ink', '--mgs-ink-dim', '--mgs-ink-muted', '--mgs-label'] },
  {
    title: 'Accent and states',
    tokens: [
      '--mgs-accent',
      '--mgs-accent-ink',
      '--mgs-accent-soft',
      '--mgs-select-bg',
      '--mgs-select-ink',
      '--mgs-danger',
      '--mgs-warning',
      '--mgs-success',
      '--mgs-info',
      '--mgs-focus',
    ],
  },
  {
    title: 'Gauges',
    tokens: ['--mgs-life-start', '--mgs-life-end', '--mgs-life-low', '--mgs-o2', '--mgs-stamina', '--mgs-track'],
  },
  {
    title: 'Codec and radar',
    tokens: [
      '--mgs-codec-bg',
      '--mgs-codec-ink',
      '--mgs-portrait-tint',
      '--mgs-radar-bg',
      '--mgs-radar-line',
      '--mgs-radar-cone',
    ],
  },
  {
    title: 'Type',
    tokens: [
      '--mgs-font',
      '--mgs-font-display',
      '--mgs-font-mono',
      '--mgs-font-digits',
      '--mgs-font-size',
      '--mgs-line-height',
      '--mgs-tracking-display',
      '--mgs-text-transform',
    ],
  },
  {
    title: 'Shape and motion',
    tokens: ['--mgs-radius', '--mgs-cut', '--mgs-bracket', '--mgs-line-width', '--mgs-duration', '--mgs-ease'],
  },
]

const isColor = (value: string) => /^(#|rgb|hsl)/i.test(value)

export function ThemingPage() {
  const { theme } = useTheme()
  const [values, setValues] = React.useState<Record<string, string>>({})
  // The era attribute is applied in a layout effect of the app, so it is in place here.
  React.useEffect(() => {
    const style = getComputedStyle(document.documentElement)
    const next: Record<string, string> = {}
    for (const group of TOKEN_GROUPS)
      for (const token of group.tokens) next[token] = style.getPropertyValue(token).trim()
    setValues(next)
  }, [theme])
  const current = MGS_THEMES.find((t) => t.value === theme)!

  return (
    <>
      <PageTitle eyebrow="Guide">Theming</PageTitle>
      <p className="docs-lead">
        Every visual value is a CSS custom property. An era is nothing more than a set of values for these tokens,
        selected with the <code>data-mgs-theme</code> attribute.
      </p>

      <section className="docs-section" aria-labelledby="th-switch">
        <h2 id="th-switch" className="docs-h2 mgs-display">
          Switching eras
        </h2>
        <CodeBlock
          label="Switching eras"
          code={`// React
<ThemeRoot theme="mgs2">…</ThemeRoot>

<!-- HTML: on any element, eras can be nested -->
<section data-mgs-theme="mgs3" class="mgs-root">…</section>`}
        />
      </section>

      <section className="docs-section" aria-labelledby="th-override">
        <h2 id="th-override" className="docs-h2 mgs-display">
          Overriding tokens
        </h2>
        <p>Redefine tokens after the stylesheet, globally or for one era, to make a variant of your own.</p>
        <CodeBlock
          label="Overriding tokens"
          code={`/* Amber terminal variant of the first era */
[data-mgs-theme="mgs1"] {
  --mgs-accent: #ffb454;
  --mgs-line-strong: #ffcf8a;
  --mgs-codec-ink: #ffcf8a;
  --mgs-cut: 6px; /* chamfer the panel corners */
}

/* One component only */
.my-panel { --mgs-surface: rgba(40, 10, 10, 0.9); }`}
        />
      </section>

      <section className="docs-section" aria-labelledby="th-tokens">
        <h2 id="th-tokens" className="docs-h2 mgs-display">
          Tokens
        </h2>
        <p className="docs-note mgs-dim">
          Live values for <strong>{current.label}</strong>, read from the page. Switch the game in the header to
          compare.
        </p>
        {TOKEN_GROUPS.map((group) => (
          <div key={group.title} className="docs-props">
            <h3 className="docs-h3 mgs-label">{group.title}</h3>
            <div className="docs-table-wrap" tabIndex={0} role="region" aria-label={`${group.title} tokens`}>
              <table className="docs-table docs-table--tokens">
                <thead>
                  <tr>
                    <th scope="col">Token</th>
                    <th scope="col">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {group.tokens.map((token) => {
                    const value = values[token] ?? ''
                    return (
                      <tr key={token}>
                        <th scope="row">
                          <code>{token}</code>
                        </th>
                        <td>
                          <span className="docs-token-value">
                            {isColor(value) && (
                              <span className="docs-swatch" style={{ background: value }} aria-hidden="true" />
                            )}
                            <code className="docs-type">{value || '–'}</code>
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </section>
    </>
  )
}
