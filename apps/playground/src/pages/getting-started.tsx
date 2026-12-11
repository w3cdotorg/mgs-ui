import { CodeBlock } from '../code-block'
import { PageTitle } from '../site/page-title'
import { href } from '../site/router'

export function GettingStartedPage() {
  return (
    <>
      <PageTitle eyebrow="Guide">Getting started</PageTitle>
      <p className="docs-lead">
        mgs-ui ships as two packages: React components with keyboard behaviour and sounds, and the framework-free CSS
        they are built on.
      </p>

      <section className="docs-section" aria-labelledby="gs-react">
        <h2 id="gs-react" className="docs-h2 mgs-display">
          React
        </h2>
        <p>Requires React 19. The stylesheet bundles the tokens, every component and the fonts.</p>
        <CodeBlock label="Install the React package" code={`npm install @w3cdotorg/mgs-ui`} />
        <CodeBlock
          label="React usage"
          code={`import '@w3cdotorg/mgs-ui/styles.css'
import { ThemeRoot, SoundProvider, Panel, Button } from '@w3cdotorg/mgs-ui'

export function App() {
  return (
    <ThemeRoot theme="mgs1">
      <SoundProvider defaultEnabled>
        <Panel title="Mission">
          <Button variant="primary">Start</Button>
        </Panel>
      </SoundProvider>
    </ThemeRoot>
  )
}`}
        />
        <p>
          <code>ThemeRoot</code> sets the ground colour, the typography and the era for its subtree. Its{' '}
          <code>theme</code> prop takes <code>"mgs1"</code>, <code>"mgs2"</code> or <code>"mgs3"</code>, and{' '}
          <code>crt</code> adds a full-screen scanline overlay.
        </p>
        <p>
          Overlays (dialogs, menus, tooltips, toasts) are rendered in a portal on <code>document.body</code> and copy
          the era of the element that opened them. If you theme the whole page, put the attribute on{' '}
          <code>&lt;html&gt;</code> instead:
        </p>
        <CodeBlock
          label="Theme the whole document"
          code={`<html data-mgs-theme="mgs3">\n  <body class="mgs-root">…</body>\n</html>`}
        />
      </section>

      <section className="docs-section" aria-labelledby="gs-css">
        <h2 id="gs-css" className="docs-h2 mgs-display">
          CSS only
        </h2>
        <p>
          No framework needed: every component is a class named <code>mgs-&lt;component&gt;</code>, with{' '}
          <code>__part</code> and <code>--modifier</code> suffixes.
        </p>
        <CodeBlock label="Install the CSS package" code={`npm install @w3cdotorg/mgs-ui-css`} />
        <CodeBlock
          label="CSS-only usage"
          code={`<link rel="stylesheet" href="node_modules/@w3cdotorg/mgs-ui-css/dist/mgs.css" />

<body class="mgs-root" data-mgs-theme="mgs2">
  <div class="mgs-panel">
    <span class="mgs-panel__brackets" aria-hidden="true"></span>
    <div class="mgs-panel__title">Codec</div>
    <button class="mgs-button mgs-button--primary mgs-button--md">Start mission</button>
    <span class="mgs-badge">Online</span>
  </div>
</body>`}
        />
        <p>
          Interactive widgets (select, dialog, tabs…) need behaviour that plain CSS cannot provide; use the React
          package for those, or wire the same classes and ARIA attributes yourself.
        </p>
      </section>

      <section className="docs-section" aria-labelledby="gs-next">
        <h2 id="gs-next" className="docs-h2 mgs-display">
          Next
        </h2>
        <ul className="docs-list">
          <li>
            <a href={href('/theming')}>Theming</a>: the tokens of each era and how to override them.
          </li>
          <li>
            <a href={href('/sounds')}>Sounds</a>: enable the synthesized menu effects.
          </li>
        </ul>
      </section>
    </>
  )
}
