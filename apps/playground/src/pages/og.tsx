import { AlertStatus, ItemSlot, LifeBar, MGS_THEMES, MgsIcons, Panel } from '@w3cdotorg/mgs-ui'
import { allDemos } from '../demos'

const SCENES = {
  mgs1: { mode: 'alert', remaining: 11.34, life: 72, item: { id: 'r', name: 'Ration', count: 2, max: 2 } },
  mgs2: { mode: 'evasion', remaining: 38, life: 58, item: { id: 'r', name: 'Ration', count: 8, max: 10 } },
  mgs3: { mode: 'caution', remaining: 99.99, life: 86, item: { id: 'r', name: 'Ration', count: 5, max: 5 } },
} as const

/**
 * Social card, rendered by scripts/screenshots.mjs at 1200×630 (Open Graph) and 1280×640 (GitHub
 * social preview). It fills the viewport and is built only from the kit's own components.
 */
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
        <strong>{allDemos.length}</strong> React + CSS components · three eras · keyboard accessible
      </p>
      <p className="docs-og-install">npm install @w3cdotorg/mgs-ui</p>
      <div className="docs-og-eras">
        {MGS_THEMES.map((t) => {
          const scene = SCENES[t.value]
          return (
            <div key={t.value} data-mgs-theme={t.value} className="mgs-root docs-og-era">
              <Panel title={`${t.value} · ${t.year}`} glow compact>
                <div className="docs-og-scene">
                  <AlertStatus mode={scene.mode} seconds={99.99} remaining={scene.remaining} sound={false} />
                  <div className="docs-og-scene-side">
                    <LifeBar value={scene.life} max={100} />
                    <ItemSlot size="sm" item={{ ...scene.item, icon: <MgsIcons.Ration /> }} />
                  </div>
                </div>
              </Panel>
            </div>
          )
        })}
      </div>
      <p className="docs-og-foot">Unofficial fan project · not affiliated with Konami</p>
    </div>
  )
}
