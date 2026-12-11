import { Button, playSound, SOUND_RECIPES, type SoundName, useSound } from '@w3cdotorg/mgs-ui'
import { CodeBlock } from '../code-block'
import { PageTitle } from '../site/page-title'

export function SoundsPage() {
  const { enabled, volume } = useSound()
  const names = Object.keys(SOUND_RECIPES) as SoundName[]
  return (
    <>
      <PageTitle eyebrow="Guide">Sounds</PageTitle>
      <p className="docs-lead">
        Menu blips, confirmations, alerts and codec tones are synthesized at runtime with the Web Audio API. No audio
        file is bundled and nothing is sampled from any game.
      </p>

      <section className="docs-section" aria-labelledby="snd-enable">
        <h2 id="snd-enable" className="docs-h2 mgs-display">
          Enabling
        </h2>
        <p>
          Sounds are off until a <code>SoundProvider</code> enables them. Components then play their own cues: cursor
          blips on hover and focus, a confirm on buttons, open and close on dialogs, and so on. On this site, the{' '}
          <strong>Sound</strong> switch in the header does the same (currently {enabled ? 'on' : 'off'}).
        </p>
        <CodeBlock
          label="SoundProvider"
          code={`import { SoundProvider } from '@w3cdotorg/mgs-ui'

<SoundProvider defaultEnabled volume={0.4}>
  <App />
</SoundProvider>`}
        />
        <p>
          Browsers only allow audio after a user gesture, so the first sound is heard on the first click or key press.
          Consider leaving sounds off by default and offering a toggle.
        </p>
      </section>

      <section className="docs-section" aria-labelledby="snd-hook">
        <h2 id="snd-hook" className="docs-h2 mgs-display">
          Playing a sound yourself
        </h2>
        <CodeBlock
          label="useSound"
          code={`import { useSound, playSound } from '@w3cdotorg/mgs-ui'

function SaveButton() {
  const { play, enabled, setEnabled } = useSound() // respects the provider
  return <button onClick={() => play('save')}>Save</button>
}

playSound('alert', 0.5) // outside React, ignores the provider`}
        />
      </section>

      <section className="docs-section" aria-labelledby="snd-list">
        <h2 id="snd-list" className="docs-h2 mgs-display">
          Audition
        </h2>
        <p className="docs-note mgs-dim">
          These buttons play each effect directly, even when the header switch is off.
        </p>
        <div className="docs-sounds">
          {names.map((name) => (
            <Button key={name} silent onClick={() => playSound(name, volume)} aria-label={`Play the ${name} sound`}>
              {name}
            </Button>
          ))}
        </div>
      </section>
    </>
  )
}
