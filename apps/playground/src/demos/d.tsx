import * as React from 'react'
import {
  AlertStatus,
  type AlertMode,
  Banner,
  Codec,
  CodecPortrait,
  type CodecStatus,
  type InventoryItem,
  ItemSelector,
  MgsIcons,
  MissionBriefing,
  Radar,
  type RadarEnemy,
  SaveList,
  StatusHUD,
  Subtitle,
  Typewriter,
} from '@w3cdotorg/mgs-ui'
import type { Demo } from '../registry'

// Original dialogue with fictional callsigns.
const CALL: Array<{ speaker: 'left' | 'right'; text: string }> = [
  { speaker: 'right', text: "Kestrel, this is Overwatch. You're inside the perimeter. How's the cold?" },
  { speaker: 'left', text: 'Manageable. Two sentries on the north catwalk, both bored.' },
  { speaker: 'right', text: 'Bored guards still have eyes. Stay off the lit grating and wait for the shift change.' },
  { speaker: 'left', text: 'Copy. Moving to the cargo lift. Kestrel out.' },
]

function CodecDemo() {
  const [status, setStatus] = React.useState<CodecStatus>('ringing')
  const [line, setLine] = React.useState(0)
  const [typed, setTyped] = React.useState(false)
  const current = CALL[line]

  const next = () => {
    if (status !== 'connected') {
      setStatus('connected')
      setLine(0)
      setTyped(false)
      return
    }
    if (line < CALL.length - 1) {
      setLine(line + 1)
      setTyped(false)
    } else {
      setStatus('idle')
    }
  }

  return (
    <div className="demo-col" style={{ width: '100%' }}>
      <Codec
        frequency={141.12}
        status={status}
        speaker={status === 'connected' ? current.speaker : null}
        left={{ name: 'Kestrel' }}
        right={{ name: 'Overwatch' }}
      >
        {status === 'connected' ? (
          <Subtitle
            key={line}
            speaker={current.speaker === 'left' ? 'Kestrel' : 'Overwatch'}
            text={current.text}
            onDone={() => setTyped(true)}
          />
        ) : status === 'ringing' ? (
          <span className="mgs-dim">Incoming transmission… press Answer.</span>
        ) : (
          <span className="mgs-muted">Transmission ended.</span>
        )}
      </Codec>
      <div className="demo-row">
        <button type="button" className="demo-btn" onClick={next}>
          {status === 'ringing' ? 'Answer' : status === 'idle' ? 'Call again' : typed ? (line < CALL.length - 1 ? 'Next line' : 'Hang up') : 'Skip'}
        </button>
        {status === 'idle' && (
          <button type="button" className="demo-btn" onClick={() => setStatus('ringing')}>
            Ring
          </button>
        )}
      </div>
    </div>
  )
}

function RadarDemo() {
  const [t, setT] = React.useState(0)
  const [jammed, setJammed] = React.useState(false)
  React.useEffect(() => {
    const id = setInterval(() => setT((v) => v + 1), 120)
    return () => clearInterval(id)
  }, [])
  const a = (t * 4) % 360
  const enemies: RadarEnemy[] = [
    { id: 1, x: Math.sin(t / 15) * 50, y: -40, angle: Math.cos(t / 15) > 0 ? 90 : 270, state: 'patrol' },
    { id: 2, x: 45, y: 30, angle: a, state: 'caution' },
    { id: 3, x: -55, y: 50, angle: 45, state: 'alert' },
  ]
  return (
    <div className="demo-row" style={{ alignItems: 'center' }}>
      <Radar enemies={enemies} jammed={jammed} facing={0} />
      <Radar enemies={enemies.slice(0, 1)} size={140} range={140} sweep={false} />
      <label className="demo-col">
        <span className="mgs-label">Jammer</span>
        <button type="button" className="demo-btn" onClick={() => setJammed((j) => !j)} aria-pressed={jammed}>
          {jammed ? 'Disable chaff' : 'Deploy chaff'}
        </button>
      </label>
    </div>
  )
}

function AlertDemo() {
  const [mode, setMode] = React.useState<AlertMode>('alert')
  const nextMode: Record<AlertMode, AlertMode> = { alert: 'evasion', evasion: 'caution', caution: 'clear', clear: 'clear' }
  return (
    <div className="demo-col">
      <AlertStatus
        mode={mode}
        seconds={mode === 'alert' ? 9.99 : mode === 'evasion' ? 14.99 : 19.99}
        onExpire={() => setMode((m) => nextMode[m])}
      />
      <div className="demo-row">
        {(['alert', 'evasion', 'caution', 'clear'] as AlertMode[]).map((m) => (
          <button key={m} type="button" className="demo-btn" aria-pressed={mode === m} onClick={() => setMode(m)}>
            {m}
          </button>
        ))}
      </div>
    </div>
  )
}

const ITEMS: InventoryItem[] = [
  { id: 'ration', name: 'Ration', icon: <MgsIcons.Ration />, count: 3, max: 5 },
  { id: 'box', name: 'Cardboard box', icon: <MgsIcons.Box /> },
  { id: 'card', name: 'Keycard L4', icon: <MgsIcons.Keycard /> },
  { id: 'scope', name: 'Binoculars', icon: <MgsIcons.Binoculars /> },
  { id: 'goggles', name: 'Thermal goggles', icon: <MgsIcons.Goggles />, equipped: true },
  { id: 'pack', name: 'Smokes', icon: <MgsIcons.Pack />, count: 12 },
]

function ItemDemo() {
  const [value, setValue] = React.useState<string | null>('ration')
  const [equipped, setEquipped] = React.useState<string | null>('goggles')
  const items = ITEMS.map((i) => ({ ...i, equipped: i.id === equipped }))
  return (
    <div className="demo-col">
      <ItemSelector items={items} value={value} onValueChange={setValue} onEquip={setEquipped} label="Items" />
      <span className="mgs-dim">
        ← → to cycle, Enter to equip. Equipped: <span className="mgs-label">{items.find((i) => i.id === equipped)?.name ?? 'None'}</span>
      </span>
    </div>
  )
}

function HudDemo() {
  const [life, setLife] = React.useState(72)
  return (
    <div className="demo-col" style={{ width: '100%' }}>
      <div style={{ position: 'relative', height: 200, width: '100%', border: '1px solid var(--mgs-line)', background: 'var(--mgs-codec-bg)' }}>
        <StatusHUD
          corner="top-left"
          name="Life"
          life={life}
          secondary={58}
          secondaryLabel="O2"
        />
        <StatusHUD
          corner="bottom-right"
          life={life}
          weapon={{ id: 'p', name: 'Sidearm', icon: <MgsIcons.Pistol />, count: 11, max: 15 }}
          item={{ id: 'r', name: 'Ration', icon: <MgsIcons.Ration />, count: 2 }}
        />
      </div>
      <div className="demo-row">
        <button type="button" className="demo-btn" onClick={() => setLife((l) => Math.max(0, l - 15))}>
          Take damage
        </button>
        <button type="button" className="demo-btn" onClick={() => setLife(100)}>
          Use ration
        </button>
      </div>
    </div>
  )
}

const btnStyle = `
.demo-btn {
  font: inherit; font-size: var(--mgs-font-size-sm); text-transform: uppercase; letter-spacing: var(--mgs-tracking-display);
  color: var(--mgs-ink); background: var(--mgs-surface-2); border: 1px solid var(--mgs-line); padding: 2px 12px; cursor: pointer;
}
.demo-btn:hover, .demo-btn[aria-pressed="true"] { border-color: var(--mgs-line-strong); background: var(--mgs-accent-soft); }`

function DemoStyles() {
  return <style>{btnStyle}</style>
}

export const demos: Demo[] = [
  {
    id: 'codec',
    name: 'Codec',
    group: 'Tactical',
    description:
      'Radio-call screen: two portrait slots around a frequency readout with signal bars, PTT and MEMORY labels, and a subtitle area. Ringing, connected and idle states with synthesized ring and open sounds. Default portraits are featureless original silhouettes; pass your own art via `portrait`.',
    render: () => (
      <>
        <DemoStyles />
        <CodecDemo />
      </>
    ),
    code: `<Codec
  frequency={141.12}
  status="connected"
  speaker="right"
  left={{ name: 'Kestrel' }}
  right={{ name: 'Overwatch', portrait: <img src="/my-art.png" alt="" /> }}
>
  <Subtitle speaker="Overwatch" text="You're inside the perimeter." />
</Codec>`,
  },
  {
    id: 'codec-portrait',
    name: 'Codec Portrait',
    group: 'Tactical',
    description: 'Standalone portrait frame with CSS-only static and flicker. Speaking, idle and no-signal states.',
    render: () => (
      <div className="demo-row">
        <div style={{ width: 140 }}>
          <CodecPortrait name="Speaking" speaking />
        </div>
        <div style={{ width: 140 }}>
          <CodecPortrait name="Idle" variant={1} />
        </div>
        <div style={{ width: 140 }}>
          <CodecPortrait name="Lost" noSignal />
        </div>
      </div>
    ),
    code: `<CodecPortrait name="Overwatch" speaking />
<CodecPortrait name="Lost" noSignal />`,
  },
  {
    id: 'typewriter',
    name: 'Typewriter & Subtitle',
    group: 'Tactical',
    description:
      'Reveals text character by character with throttled blips. Click or press Enter to skip. The full text is always available to screen readers, and reduced-motion users get it instantly.',
    render: () => <TypewriterDemo />,
    code: `<Typewriter text="Signal acquired. Stand by." speed={40} onDone={() => {}} />
<Subtitle speaker="Overwatch" text="Shift change in ninety seconds." />`,
  },
  {
    id: 'radar',
    name: 'Radar',
    group: 'Tactical',
    description:
      'Top-down SVG minimap: grid, rotating sweep, player marker and enemy dots with vision cones coloured by state (patrol / caution / alert). Jammed mode replaces the picture with static.',
    render: () => <RadarDemo />,
    code: `<Radar
  range={100}
  facing={0}
  enemies={[
    { x: 20, y: -40, angle: 90, state: 'patrol' },
    { x: -55, y: 50, angle: 45, state: 'alert' },
  ]}
/>
<Radar jammed />`,
  },
  {
    id: 'alert-status',
    name: 'Alert Status',
    group: 'Tactical',
    description:
      'HUD status banner with countdown: ALERT → EVASION → CAUTION → CLEAR. Plays an original stinger when entering alert. Here each phase hands over to the next when its timer runs out.',
    render: () => (
      <>
        <DemoStyles />
        <AlertDemo />
      </>
    ),
    code: `<AlertStatus mode="alert" seconds={9.99} onExpire={() => setMode('evasion')} />
<AlertStatus mode="caution" remaining={12.5} />`,
  },
  {
    id: 'item-selector',
    name: 'Item Selector',
    group: 'Tactical',
    description:
      'Equipment quick-select strip with a NONE slot, counts and an equipped marker. Arrow keys cycle, Enter equips. Ships with a set of original line icons (`MgsIcons`).',
    render: () => <ItemDemo />,
    code: `<ItemSelector
  items={[
    { id: 'ration', name: 'Ration', icon: <MgsIcons.Ration />, count: 3, max: 5 },
    { id: 'box', name: 'Cardboard box', icon: <MgsIcons.Box /> },
  ]}
  value={value}
  onValueChange={setValue}
  onEquip={setEquipped}
/>`,
  },
  {
    id: 'status-hud',
    name: 'Status HUD',
    group: 'Tactical',
    description: 'Composite overlay: life gauge (flashes when low), optional O2 / stamina gauge, weapon and item slots. Pin it to a corner.',
    render: () => (
      <>
        <DemoStyles />
        <HudDemo />
      </>
    ),
    code: `<StatusHUD
  corner="bottom-right"
  life={72}
  secondary={58}
  secondaryLabel="O2"
  weapon={{ id: 'p', name: 'Sidearm', icon: <MgsIcons.Pistol />, count: 11, max: 15 }}
  item={{ id: 'r', name: 'Ration', icon: <MgsIcons.Ration />, count: 2 }}
/>`,
  },
  {
    id: 'mission-briefing',
    name: 'Mission Briefing',
    group: 'Tactical',
    description: 'Briefing panel with a codename header, metadata, an objective checklist (done / active / pending / failed) and an optional stamp.',
    render: () => (
      <MissionBriefing
        title="Operation Glass Heron"
        stamp
        meta={[
          { label: 'Location', value: 'Offshore relay station, North Sea' },
          { label: 'Insertion', value: 'Submersible, 02:40' },
        ]}
        objectives={[
          { label: 'Infiltrate the lower dock', status: 'done' },
          { label: 'Recover the encrypted drive', status: 'active' },
          { label: 'Reach the extraction point', status: 'pending' },
        ]}
      >
        Retrieve the drive before the relay transmits. No lethal force.
      </MissionBriefing>
    ),
    code: `<MissionBriefing
  title="Operation Glass Heron"
  stamp
  objectives={[
    { label: 'Infiltrate the lower dock', status: 'done' },
    { label: 'Recover the encrypted drive', status: 'active' },
  ]}
/>`,
  },
  {
    id: 'save-list',
    name: 'Save List',
    group: 'Tactical',
    description: 'Save-file slots with location, play time, date and difficulty. Arrow keys move, Enter (or double-click) confirms with a save jingle.',
    render: () => <SaveDemo />,
    code: `<SaveList
  saves={[
    { id: 'a', slot: 1, location: 'Cargo lift B2', playTime: '03:42:17', date: '1998-09-03', difficulty: 'Hard' },
    { id: 'b', slot: 2, empty: true },
  ]}
  onConfirm={(save) => console.log(save)}
/>`,
  },
  {
    id: 'banner',
    name: 'Banner',
    group: 'Tactical',
    description: 'Status ticker line, static or scrolling. Uses role="status"; the marquee stops under reduced motion.',
    render: () => (
      <div className="demo-col" style={{ width: '100%' }}>
        <Banner variant="danger" marquee>
          Intruder detected · Sector 4 · All units converge on the hangar
        </Banner>
        <Banner variant="warning">Radio silence in effect</Banner>
        <Banner variant="info">Checkpoint reached</Banner>
      </div>
    ),
    code: `<Banner variant="danger" marquee>Intruder detected · Sector 4</Banner>
<Banner variant="info">Checkpoint reached</Banner>`,
  },
]

function TypewriterDemo() {
  const [n, setN] = React.useState(0)
  return (
    <div className="demo-col">
      <DemoStyles />
      <Typewriter key={n} text="Signal acquired. Stand by for encrypted burst transmission." speed={40} />
      <Subtitle speaker="Overwatch" text="Shift change in ninety seconds. Make it count." key={`s${n}`} />
      <button type="button" className="demo-btn" onClick={() => setN((v) => v + 1)}>
        Replay
      </button>
    </div>
  )
}

function SaveDemo() {
  const [saved, setSaved] = React.useState<string | null>(null)
  return (
    <div className="demo-col" style={{ width: '100%' }}>
      <SaveList
        saves={[
          { id: 'a', slot: 1, location: 'Cargo lift B2', playTime: '03:42:17', date: '1998-09-03', difficulty: 'Hard' },
          { id: 'b', slot: 2, location: 'Comms tower roof', playTime: '05:10:02', date: '1998-09-04', difficulty: 'Normal' },
          { id: 'c', slot: 3, empty: true },
        ]}
        onConfirm={(s) => setSaved(`Slot ${String(s.slot).padStart(2, '0')}`)}
        style={{ width: '100%' }}
      />
      {saved && <span className="mgs-dim">Saved to {saved}.</span>}
    </div>
  )
}
