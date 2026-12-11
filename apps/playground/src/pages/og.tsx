import { Badge, Button, MGS_THEMES, Panel } from '@w3cdotorg/mgs-ui'
import { allDemos } from '../demos'

/** 1200×630 social card, rendered by scripts/screenshots.mjs. Original composition only. */
export function OgCard() {
  return (
    <div className="docs-og mgs-root">
      <div className="docs-og-head">
        <span className="docs-brand-mark" aria-hidden="true" />
        <span className="mgs-display docs-og-brand">mgs-ui</span>
        <span className="docs-brand-tag">fan-made</span>
      </div>
      <h1 className="mgs-display docs-og-title">Tactical espionage UI kit</h1>
      <p className="docs-og-sub">
        <span className="mgs-digits docs-og-count">{allDemos.length}</span> React + CSS components · three eras · MIT
      </p>
      <div className="docs-og-eras">
        {MGS_THEMES.map((t) => (
          <div key={t.value} data-mgs-theme={t.value} className="mgs-root docs-og-era">
            <Panel title={String(t.year)} glow>
              <p className="mgs-display docs-og-era-title">{t.value}</p>
              <div className="docs-era-row">
                <Button variant="primary" size="sm">
                  Start
                </Button>
                <Badge>Online</Badge>
              </div>
            </Panel>
          </div>
        ))}
      </div>
      <p className="docs-og-foot">Unofficial fan project · not affiliated with Konami</p>
    </div>
  )
}
