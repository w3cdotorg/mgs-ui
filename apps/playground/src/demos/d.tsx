import * as React from 'react'
import {
  AlertStatus,
  type AlertMode,
  Banner,
  Button,
  CAMO_PATTERNS,
  CamoIndex,
  CamoList,
  type CamoEntry,
  Codec,
  CodecPortrait,
  type CodecStatus,
  CureStatus,
  EquipInfo,
  type InventoryItem,
  ItemSelector,
  ItemSlot,
  MgsIcons,
  MissionBriefing,
  OptionAction,
  OptionMenu,
  OptionRow,
  PauseOverlay,
  TitleScreen,
  BriefingFile,
  ChoiceList,
  GameOver,
  MissionLog,
  SaveScreen,
  Radar,
  type RadarEnemy,
  SaveList,
  StatusHUD,
  Subtitle,
  SurvivalMenu,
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
  const [single, setSingle] = React.useState(false)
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
        speaker={status === 'connected' ? (single ? 'left' : current.speaker) : null}
        left={single ? { name: 'Overwatch' } : { name: 'Kestrel' }}
        right={single ? undefined : { name: 'Overwatch' }}
        pager={single ? '02/04' : undefined}
      >
        {status === 'connected' ? (
          <Subtitle
            key={line}
            speaker={single ? undefined : current.speaker === 'left' ? 'Kestrel' : 'Overwatch'}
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
        <Button size="sm" onClick={next}>
          {status === 'ringing'
            ? 'Answer'
            : status === 'idle'
              ? 'Call again'
              : typed
                ? line < CALL.length - 1
                  ? 'Next line'
                  : 'Hang up'
                : 'Skip'}
        </Button>
        {status === 'idle' && (
          <Button size="sm" variant="outline" onClick={() => setStatus('ringing')}>
            Ring
          </Button>
        )}
        <Button size="sm" variant="ghost" aria-pressed={single} onClick={() => setSingle((s) => !s)}>
          {single ? 'Two portraits' : 'Single portrait'}
        </Button>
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
  const enemies: RadarEnemy[] = [
    { id: 1, x: -25 + Math.sin(t / 15) * 35, y: -40, angle: Math.cos(t / 15) > 0 ? 90 : 270, state: 'patrol' },
    { id: 2, x: 60, y: -2, angle: 270 + Math.sin(t / 9) * 25, state: 'caution' },
    { id: 3, x: -42, y: 78, angle: 20, state: 'alert' },
  ]
  return (
    <div className="demo-row" style={{ alignItems: 'center' }}>
      <Radar enemies={enemies} jammed={jammed} />
      <Radar enemies={enemies.slice(0, 1)} size={130} range={140} walls={[]} sweep />
      <div className="demo-col">
        <span className="mgs-label">Jammer</span>
        <Button size="sm" onClick={() => setJammed((j) => !j)} aria-pressed={jammed}>
          {jammed ? 'Disable chaff' : 'Deploy chaff'}
        </Button>
      </div>
    </div>
  )
}

function AlertDemo() {
  const [mode, setMode] = React.useState<AlertMode>('alert')
  const nextMode: Record<AlertMode, AlertMode> = {
    alert: 'evasion',
    evasion: 'caution',
    caution: 'clear',
    clear: 'clear',
  }
  return (
    <div className="demo-col">
      <div className="demo-row" style={{ alignItems: 'flex-start' }}>
        <AlertStatus
          mode={mode}
          seconds={mode === 'alert' ? 12 : mode === 'evasion' ? 20 : 30}
          onExpire={() => setMode((m) => nextMode[m])}
        />
        <AlertStatus mode="evasion" remaining={43.35} sound={false} />
        <AlertStatus mode="caution" remaining={99.99} sound={false} />
      </div>
      <div className="demo-row">
        {(['alert', 'evasion', 'caution', 'clear'] as AlertMode[]).map((m) => (
          <Button
            key={m}
            size="sm"
            variant={m === mode ? 'primary' : 'default'}
            aria-pressed={m === mode}
            onClick={() => setMode(m)}
          >
            {m}
          </Button>
        ))}
      </div>
    </div>
  )
}

const ITEMS: InventoryItem[] = [
  { id: 'card', name: 'Card', icon: <MgsIcons.Keycard />, countLabel: 'LV.4' },
  { id: 'ration', name: 'Ration', icon: <MgsIcons.Ration />, count: 3, max: 5 },
  { id: 'pack', name: 'Smokes', icon: <MgsIcons.Pack />, count: 12 },
  { id: 'goggles', name: 'Thermal.G', icon: <MgsIcons.Goggles />, equipped: true },
  { id: 'box', name: 'C.Box', icon: <MgsIcons.Box /> },
  { id: 'scope', name: 'Scope', icon: <MgsIcons.Binoculars /> },
]

const ITEM_NOTES: Record<string, { title: string; lines: string[] }> = {
  card: { title: 'Security card', lines: ['Opens level 4 doors.', 'Works while equipped.'] },
  ration: { title: 'Ration', lines: ['Field meal.', 'Restores life when used.'] },
  pack: { title: 'Smokes', lines: ['Reveals infrared beams.', 'Slowly drains life.'] },
  goggles: { title: 'Thermal goggles', lines: ['Shows heat sources in the dark.'] },
  box: { title: 'Cardboard box', lines: ['Hold still inside it.', 'Guards rarely look twice.'] },
  scope: { title: 'Scope', lines: ['Zoom on distant areas.', 'Cannot move while in use.'] },
}

function ItemDemo() {
  const [value, setValue] = React.useState<string | null>('ration')
  const [equipped, setEquipped] = React.useState<string | null>('goggles')
  const items = ITEMS.map((i) => ({ ...i, equipped: i.id === equipped }))
  const note = value ? ITEM_NOTES[value] : null
  return (
    <div className="demo-col" style={{ width: '100%' }}>
      <div className="demo-row" style={{ alignItems: 'flex-end' }}>
        <ItemSelector
          layout="corner"
          columnCount={3}
          items={items}
          value={value}
          onValueChange={setValue}
          onEquip={setEquipped}
        />
        <EquipInfo caption="Equip" title={note ? note.title : '?'} style={{ maxWidth: 320 }}>
          {note ? note.lines.map((l) => <p key={l}>{l}</p>) : <p>Nothing equipped.</p>}
        </EquipInfo>
      </div>
      <ItemSelector items={items.slice(0, 4)} defaultValue="card" label="Quick select" />
      <div className="mgs-dim">
        Arrow keys to cycle, <span className="mgs-label">Enter</span> to equip. Equipped:{' '}
        <span className="mgs-label">{items.find((i) => i.equipped)?.name ?? 'None'}</span>
      </div>
    </div>
  )
}

function HudDemo() {
  const [life, setLife] = React.useState(72)
  const [paused, setPaused] = React.useState(false)
  return (
    <div className="demo-col" style={{ width: '100%' }}>
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: 240,
          background: 'linear-gradient(160deg, var(--mgs-surface-2), var(--mgs-bg))',
          border: '1px solid var(--mgs-line)',
          overflow: 'hidden',
        }}
      >
        <StatusHUD corner="top-left" life={life} secondary={64} />
        <StatusHUD
          corner="bottom-left"
          life={life}
          name="Kestrel"
          secondary={55}
          secondaryVariant="stamina"
          item={{ id: 'r', name: 'Ration', icon: <MgsIcons.Ration />, count: 1, max: 2 }}
        />
        <div style={{ position: 'absolute', right: 12, bottom: 12 }}>
          <ItemSlot item={{ id: 'p', name: 'Sidearm', icon: <MgsIcons.Pistol />, count: 11, max: 25, ticks: true }} />
        </div>
        <div style={{ position: 'absolute', right: 12, top: 12 }}>
          <CamoIndex value={life > 40 ? 85 : -10} uniform="Woodland" face="Stripe" swatch={CAMO_PATTERNS.woodland} />
        </div>
        <PauseOverlay open={paused} location="Cargo dock" />
      </div>
      <div className="demo-row">
        <Button size="sm" variant="danger" onClick={() => setLife((l) => Math.max(0, l - 17))}>
          Take damage
        </Button>
        <Button size="sm" onClick={() => setLife(100)}>
          Use ration
        </Button>
        <Button size="sm" variant="outline" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
          {paused ? 'Resume' : 'Pause'}
        </Button>
      </div>
    </div>
  )
}

function OptionDemo() {
  const [caption, setCaption] = React.useState('on')
  const [exited, setExited] = React.useState(false)
  return (
    <div className="demo-col" style={{ width: '100%', alignItems: 'center' }}>
      <OptionMenu title="Option">
        <OptionRow
          label="Caption"
          options={[
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
          value={caption}
          onValueChange={setCaption}
        />
        <OptionRow label="Sound" options={['Stereo', 'Monaural']} defaultValue="Stereo" />
        <OptionRow label="Vibration" options={['On', 'Off']} defaultValue="Off" />
        <OptionRow label="Radar" options={['Type 1', 'Type 2', 'Off']} defaultValue="Type 1" />
        <OptionAction>Screen</OptionAction>
        <OptionAction>Key config</OptionAction>
        <OptionAction boxed onClick={() => setExited(true)}>
          Exit
        </OptionAction>
      </OptionMenu>
      <div className="mgs-dim" aria-live="polite">
        Captions: <span className="mgs-label">{caption}</span>
        {exited ? ' · Exit pressed' : ''}
      </div>
    </div>
  )
}

const CAMOS: CamoEntry[] = [
  {
    id: 'bare',
    name: 'Bare',
    value: -20,
    swatch: 'linear-gradient(135deg, #c9a577, #b08a5c)',
    description: 'No uniform on the upper body. Offers very little concealment.',
  },
  {
    id: 'olive',
    name: 'Olive drab',
    value: -5,
    swatch: CAMO_PATTERNS.oliveDrab,
    description: 'Standard issue. Unremarkable everywhere.',
  },
  {
    id: 'tiger',
    name: 'Tiger',
    value: 0,
    swatch: CAMO_PATTERNS.tigerStripe,
    description: 'Striped pattern for tall grass and reeds.',
  },
  {
    id: 'leaf',
    name: 'Leaf',
    value: 0,
    swatch: CAMO_PATTERNS.leaf,
    isNew: true,
    description: 'Bright foliage pattern for sunlit undergrowth.',
  },
  {
    id: 'woodland',
    name: 'Woodland',
    value: 20,
    swatch: CAMO_PATTERNS.woodland,
    isNew: true,
    description: 'Dark blotches that vanish against tree trunks.',
  },
  {
    id: 'desert',
    name: 'Desert',
    value: -30,
    swatch: CAMO_PATTERNS.desert,
    description: 'Sand pattern. Stands out badly in the jungle.',
  },
  {
    id: 'splinter',
    name: 'Splinter',
    value: -5,
    swatch: CAMO_PATTERNS.splinter,
    description: 'Angular grey pattern for rock and concrete.',
  },
]

function SurvivalDemo() {
  const [screen, setScreen] = React.useState('camo')
  const [worn, setWorn] = React.useState('tiger')
  const [picked, setPicked] = React.useState('woodland')
  const current = CAMOS.find((c) => c.id === worn)!
  return (
    <div className="demo-row" style={{ width: '100%', alignItems: 'flex-start' }}>
      <div className="demo-col" style={{ flex: '1 1 240px' }}>
        <div className="demo-row" style={{ width: '100%', justifyContent: 'space-between' }}>
          <StatusHUD life={62} name="Kestrel" secondary={70} secondaryVariant="stamina" />
          <CamoIndex value={30 + current.value * 2} uniform={current.name} face="Stripe" swatch={current.swatch} />
        </div>
        <SurvivalMenu
          value={screen}
          onValueChange={setScreen}
          items={[
            { id: 'camo', label: 'Camouflage', description: 'Choose a uniform and face paint.' },
            { id: 'pack', label: 'Backpack', description: 'Sort the gear you carry.' },
            { id: 'food', label: 'Food', description: 'Eat to recover stamina.' },
            { id: 'cure', label: 'Cure', description: 'Treat injuries and illness.' },
            { id: 'opt', label: 'Options', description: 'Change settings.' },
            { id: 'map', label: 'Map', description: 'Check the area map.', disabled: true },
          ]}
        />
      </div>
      <div style={{ flex: '1 1 280px', paddingLeft: 14 }}>
        {screen === 'cure' ? (
          <CureStatus
            injury="Cut"
            conditions={['Deep cut on the forearm.', 'Bleeding.', 'No bandage applied.', 'Not yet disinfected.']}
            cure={25}
          />
        ) : (
          <CamoList
            items={CAMOS}
            value={picked}
            onValueChange={setPicked}
            equipped={worn}
            onEquip={(c) => setWorn(c.id)}
          />
        )}
      </div>
    </div>
  )
}

function TypewriterDemo() {
  const [n, setN] = React.useState(0)
  return (
    <div className="demo-col" style={{ width: '100%' }}>
      <Typewriter key={n} text="Signal acquired. Stand by for encrypted burst transmission." speed={40} />
      <Subtitle speaker="Overwatch" text="Shift change in ninety seconds. Make it count." key={`s${n}`} />
      <Button size="sm" onClick={() => setN((v) => v + 1)}>
        Replay
      </Button>
    </div>
  )
}

function SaveDemo() {
  const [msg, setMsg] = React.useState('Arrow keys to move, Enter to save.')
  return (
    <div className="demo-col" style={{ width: '100%' }}>
      <SaveList
        saves={[
          {
            id: 's1',
            slot: 1,
            location: 'Cargo lift B2',
            playTime: '03:42:17',
            date: '1998-09-03',
            difficulty: 'Hard',
          },
          {
            id: 's2',
            slot: 2,
            location: 'Comms tower roof',
            playTime: '05:10:02',
            date: '1998-09-04',
            difficulty: 'Normal',
          },
          { id: 's3', slot: 3, empty: true },
        ]}
        onConfirm={(s) => setMsg(`Saved to slot ${String(s.slot).padStart(2, '0')}.`)}
      />
      <div className="mgs-dim" aria-live="polite">
        {msg}
      </div>
    </div>
  )
}

function TitleScreenDemo() {
  const [started, setStarted] = React.useState(0)
  return (
    <div className="demo-col" style={{ width: '100%' }}>
      <TitleScreen
        kicker="Tactical espionage UI"
        title={
          <>
            Glass Heron <em>2</em>
          </>
        }
        subtitle="Northern relay"
        footer="Fan-made demo screen"
        onStart={() => setStarted((n) => n + 1)}
      />
      <p className="mgs-dim" aria-live="polite">
        {started ? `Start pressed ${started}×` : 'Press the prompt (or Enter on it).'}
      </p>
    </div>
  )
}

function GameOverDemo() {
  const [picked, setPicked] = React.useState<string | null>(null)
  return (
    <div className="demo-col" style={{ width: '100%' }}>
      <GameOver subtitle="Mission failed: you were spotted at the cargo dock." onSelect={setPicked}>
        <dl className="demo-stats">
          <dt>Play time</dt>
          <dd>03:42:17</dd>
          <dt>Alerts</dt>
          <dd>4</dd>
          <dt>Rations used</dt>
          <dd>2</dd>
        </dl>
      </GameOver>
      <p className="mgs-dim" aria-live="polite">
        {picked ? `Selected: ${picked}` : 'Arrow keys move the highlight, Enter selects.'}
      </p>
    </div>
  )
}

function SaveScreenDemo() {
  const [phase, setPhase] = React.useState<'ask' | 'saving' | 'done'>('ask')
  const [storage, setStorage] = React.useState('s1')
  React.useEffect(() => {
    if (phase !== 'saving') return
    const t = setTimeout(() => setPhase('done'), 1600)
    return () => clearTimeout(t)
  }, [phase])
  return (
    <div className="demo-col" style={{ width: '100%' }}>
      <ChoiceList
        aria-label="Save prompt"
        options={[
          { id: 'save', label: 'Save' },
          { id: 'skip', label: 'Do not save' },
        ]}
        onSelect={(id) => setPhase(id === 'save' ? 'saving' : 'ask')}
      />
      <SaveScreen
        storages={[
          { id: 's1', label: 'Storage 1' },
          { id: 's2', label: 'Storage 2' },
        ]}
        storage={storage}
        onStorageChange={setStorage}
        status={phase === 'saving' ? 'Saving...' : phase === 'done' ? 'Save completed' : undefined}
        busy={phase === 'saving'}
      >
        {storage === 's1' ? 'Cargo lift B2 - 03:42:17' : 'New file [need 1 block]'}
      </SaveScreen>
    </div>
  )
}

const BRIEFING_SECTIONS = [
  { id: 'mission', label: 'mission description' },
  { id: 'outline', label: 'operation outline', topics: [{ id: 'route', label: 'insertion route' }] },
  {
    id: 'members',
    label: 'operation member',
    topics: [
      { id: 'kestrel', label: 'field agent' },
      { id: 'overwatch', label: 'radio support' },
    ],
  },
  {
    id: 'details',
    label: 'detailed information',
    topics: [
      { id: 'relay', label: 'the relay station' },
      { id: 'drive', label: 'the encrypted drive' },
      { id: 'patrols', label: 'patrol schedule' },
      { id: 'weather', label: 'weather window' },
    ],
  },
]

function BriefingFileDemo() {
  const [last, setLast] = React.useState('')
  return (
    <div className="demo-col" style={{ width: '100%' }}>
      <BriefingFile
        sections={BRIEFING_SECTIONS}
        defaultValue="details"
        onSelect={(section, topic) => setLast(topic ? `${section} / ${topic}` : section)}
        onExit={() => setLast('exit')}
      />
      <p className="mgs-dim" aria-live="polite">
        {last ? `Opened: ${last}` : 'Up / Down switch sections; Tab reaches the topics.'}
      </p>
    </div>
  )
}

const LOG_PAGES = [
  'A relay station on an offshore platform went silent at 02:10. Its last burst carried an encrypted drive index that should never have left the mainland.',
  'Operation Glass Heron sends one agent in by submersible. Recover the drive before the next scheduled transmission and leave no trace of the visit.',
]

function MissionLogDemo() {
  const [closed, setClosed] = React.useState(false)
  return (
    <div className="demo-col" style={{ width: '100%' }}>
      <MissionLog
        pages={LOG_PAGES.map((text) => (
          <p key={text} style={{ margin: 0 }}>
            {text}
          </p>
        ))}
        onExit={() => setClosed(true)}
      />
      <p className="mgs-dim" aria-live="polite">
        {closed ? 'Exit pressed.' : 'Left / Right or PageUp / PageDown turn the pages.'}
      </p>
    </div>
  )
}

export const demos: Demo[] = [
  {
    id: 'codec',
    name: 'Codec',
    group: 'Tactical',
    description:
      'Radio-call screen whose layout follows the era: twin tall portraits around a framed tuner (MGS1), bracketed portraits with a boxed subtitle (MGS2), a single portrait over a meter band (MGS3). Ringing, connected and idle states with synthesized sounds. Default portraits are featureless original silhouettes; pass your own art via `portrait`.',
    render: () => <CodecDemo />,
    code: `<Codec
  frequency={141.12}
  status="connected"
  speaker="right"
  left={{ name: 'Kestrel' }}
  right={{ name: 'Overwatch', portrait: <img src="/my-art.png" alt="" /> }}
>
  <Subtitle speaker="Overwatch" text="You're inside the perimeter." />
</Codec>

{/* single-portrait call with a pager caption */}
<Codec frequency="140.85" left={{ name: 'Overwatch' }} pager="02/04" />`,
  },
  {
    id: 'codec-portrait',
    name: 'Codec Portrait',
    group: 'Tactical',
    description: 'Standalone portrait frame with CSS-only scanlines and flicker. Speaking, idle and no-signal states.',
    render: () => (
      <div className="demo-row">
        <div style={{ width: 120 }}>
          <CodecPortrait name="Speaking" speaking />
        </div>
        <div style={{ width: 120 }}>
          <CodecPortrait name="Idle" variant={1} />
        </div>
        <div style={{ width: 120 }}>
          <CodecPortrait name="Lost" noSignal />
        </div>
      </div>
    ),
    code: `<CodecPortrait name="Speaking" speaking />
<CodecPortrait name="Idle" variant={1} />
<CodecPortrait name="Lost" noSignal />`,
  },
  {
    id: 'typewriter',
    name: 'Typewriter & Subtitle',
    group: 'Tactical',
    description:
      'Reveals text character by character with throttled blips. Click or press Enter to skip. Screen readers get the full line at once, and reduced-motion users see it instantly.',
    render: () => <TypewriterDemo />,
    code: `<Typewriter text="Signal acquired. Stand by." speed={40} onDone={() => {}} />
<Subtitle speaker="Overwatch" text="Shift change in ninety seconds." />`,
  },
  {
    id: 'radar',
    name: 'Radar',
    group: 'Tactical',
    description:
      'Translucent square minimap: wireframe walls, the player at the centre and enemy dots with vision cones coloured by state (patrol, caution, alert). `jammed` replaces it with static.',
    render: () => <RadarDemo />,
    code: `<Radar
  range={100}
  walls={[[[-70, -55], [20, -55], [20, -20], [95, -20]]]}
  enemies={[
    { x: 20, y: -40, angle: 90, state: 'patrol' },
    { x: -42, y: 78, angle: 20, state: 'alert' },
  ]}
/>
<Radar jammed />`,
  },
  {
    id: 'alert-status',
    name: 'Alert Status',
    group: 'Tactical',
    description:
      'HUD panel with the mode word, data lines and a 7-segment countdown. Alert, evasion, caution and clear modes; counts down on its own or follows `remaining`.',
    render: () => <AlertDemo />,
    code: `<AlertStatus mode="alert" seconds={12} onExpire={() => setMode('evasion')} />
<AlertStatus mode="evasion" remaining={43.35} />
<AlertStatus mode="clear" />`,
  },
  {
    id: 'item-selector',
    name: 'Item Selector & Equip Info',
    group: 'Tactical',
    description:
      'Equipment boxes with the count top-left, icon and name. `layout="corner"` draws the L-shaped item menu; the default is a strip. Pair it with EquipInfo, the captioned description box.',
    render: () => <ItemDemo />,
    code: `<ItemSelector
  layout="corner"
  columnCount={3}
  items={[
    { id: 'card', name: 'Card', icon: <MgsIcons.Keycard />, countLabel: 'LV.4' },
    { id: 'ration', name: 'Ration', icon: <MgsIcons.Ration />, count: 3, max: 5 },
  ]}
  onEquip={(id) => equip(id)}
/>

<EquipInfo caption="Equip" title="Ration">
  <p>Field meal.</p>
  <p>Restores life when used.</p>
</EquipInfo>`,
  },
  {
    id: 'status-hud',
    name: 'Status HUD',
    group: 'Tactical',
    description:
      'Composite overlay built from LifeBar and ItemSlot: life gauge, optional O2 or stamina, equipped item and weapon (with an ammo tick strip). Shown here with CamoIndex and PauseOverlay.',
    render: () => <HudDemo />,
    code: `<StatusHUD corner="top-left" life={72} secondary={64} />
<StatusHUD
  corner="bottom-right"
  life={72}
  weapon={{ id: 'p', name: 'Sidearm', icon: <MgsIcons.Pistol />, count: 11, max: 25, ticks: true }}
  item={{ id: 'r', name: 'Ration', icon: <MgsIcons.Ration />, count: 1, max: 2 }}
/>
<CamoIndex value={85} uniform="Woodland" face="Stripe" swatch={CAMO_PATTERNS.woodland} />
<PauseOverlay open={paused} location="Cargo dock" />`,
  },
  {
    id: 'title-screen',
    name: 'Title Screen',
    group: 'Tactical',
    description:
      'Attract screen: your own title in the title lettering of the era (slanted in MGS1, tall and condensed in MGS2 and MGS3), with a line above and a second line below, over a CSS-only backdrop (scrolling data lines, or camouflage in MGS3) and a start prompt. Wrap part of the title in `<em>` to tint it. Pass `onStart` to make the prompt a button.',
    render: () => <TitleScreenDemo />,
    code: `<TitleScreen
  kicker="Tactical espionage UI"
  title={<>Glass Heron <em>2</em></>}
  subtitle="Northern relay"
  footer="Fan-made demo screen"
  onStart={() => start()}
/>`,
  },
  {
    id: 'game-over',
    name: 'Game Over',
    group: 'Tactical',
    description:
      'End-of-mission screen: a headline over a line of actions, with room for results. Outlined slanted headline in MGS1, plain results layout in MGS2, spaced letters over a dark band in MGS3.',
    render: () => <GameOverDemo />,
    code: `<GameOver subtitle="Mission failed" onSelect={(id) => (id === 'continue' ? retry() : quit())}>
  <dl>
    <dt>Play time</dt>
    <dd>03:42:17</dd>
  </dl>
</GameOver>`,
  },
  {
    id: 'save-screen',
    name: 'Save Screen & Choice List',
    group: 'Tactical',
    description:
      'ChoiceList is the short "SAVE / DO NOT SAVE" prompt (drop it into a Codec). SaveScreen frames a storage choice, the file area and a StatusPill for progress.',
    render: () => <SaveScreenDemo />,
    code: `<ChoiceList
  aria-label="Save prompt"
  options={[{ id: 'save', label: 'Save' }, { id: 'skip', label: 'Do not save' }]}
  onSelect={(id) => id === 'save' && save()}
/>

<SaveScreen
  storages={[{ id: 's1', label: 'Storage 1' }, { id: 's2', label: 'Storage 2' }]}
  status="Saving..."
  busy
>
  New file [need 1 block]
</SaveScreen>`,
  },
  {
    id: 'briefing-file',
    name: 'Briefing File',
    group: 'Tactical',
    description:
      "Two-level briefing menu: boxed sections on the left (tabs, Up / Down), the open section's topics on the right, and an exit.",
    render: () => <BriefingFileDemo />,
    code: `<BriefingFile
  sections={[
    { id: 'mission', label: 'mission description' },
    { id: 'details', label: 'detailed information', topics: [{ id: 'relay', label: 'the relay station' }] },
  ]}
  onSelect={(section, topic) => open(section, topic)}
  onExit={() => close()}
/>`,
  },
  {
    id: 'mission-log',
    name: 'Mission Log',
    group: 'Tactical',
    description:
      'Paged text reader: header, tinted reading panel, page count, previous / next and exit. Left / Right or PageUp / PageDown turn the pages.',
    render: () => <MissionLogDemo />,
    code: `<MissionLog
  pages={[<p>First page.</p>, <p>Second page.</p>]}
  onExit={() => close()}
/>`,
  },
  {
    id: 'option-menu',
    name: 'Option Menu',
    group: 'Tactical',
    description:
      'Options screen: each caption sits in an elongated hexagon, the chosen value is boxed and wired to it. Up / Down move between rows, Left / Right change the value. Each row is a radio group.',
    render: () => <OptionDemo />,
    code: `<OptionMenu title="Option">
  <OptionRow label="Caption" options={['On', 'Off']} value={caption} onValueChange={setCaption} />
  <OptionRow label="Sound" options={['Stereo', 'Monaural']} />
  <OptionAction>Key config</OptionAction>
  <OptionAction boxed>Exit</OptionAction>
</OptionMenu>`,
  },
  {
    id: 'survival-viewer',
    name: 'Survival Viewer',
    group: 'Tactical',
    description:
      'Field-viewer pieces designed for the MGS3 theme: SurvivalMenu (cream selection bar), CamoList (swatch, signed bonus, equipped check), CamoIndex and CureStatus. Pick "Cure" in the menu to see the injury report.',
    render: () => <SurvivalDemo />,
    code: `<SurvivalMenu items={[{ id: 'camo', label: 'Camouflage', description: 'Choose a uniform.' }]} onSelect={open} />

<CamoList
  items={[{ id: 'woodland', name: 'Woodland', value: 20, swatch: CAMO_PATTERNS.woodland }]}
  equipped="woodland"
  onEquip={(camo) => wear(camo.id)}
/>

<CamoIndex value={-10} uniform="Desert" face="None" swatch={CAMO_PATTERNS.desert} />

<CureStatus injury="Cut" conditions={['Bleeding.', 'No bandage applied.']} cure={25} />`,
  },
  {
    id: 'mission-briefing',
    name: 'Mission Briefing',
    group: 'Tactical',
    description:
      'Briefing panel with a codename header, metadata, an objective checklist (done / active / pending / failed) and an optional stamp.',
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
  meta={[{ label: 'Location', value: 'Offshore relay station' }]}
  objectives={[
    { label: 'Infiltrate the lower dock', status: 'done' },
    { label: 'Recover the encrypted drive', status: 'active' },
  ]}
>
  Retrieve the drive before the relay transmits.
</MissionBriefing>`,
  },
  {
    id: 'save-list',
    name: 'Save List',
    group: 'Tactical',
    description:
      'Save-file entries with slot number, location, play time, date and difficulty. Roving focus; Enter or double-click confirms.',
    render: () => <SaveDemo />,
    code: `<SaveList
  saves={[
    { id: 's1', slot: 1, location: 'Cargo lift B2', playTime: '03:42:17', date: '1998-09-03', difficulty: 'Hard' },
    { id: 's3', slot: 3, empty: true },
  ]}
  onConfirm={(save) => write(save)}
/>`,
  },
  {
    id: 'banner',
    name: 'Banner',
    group: 'Tactical',
    description:
      'Status ticker line. Variants for danger, warning and info; `marquee` scrolls long messages (static under reduced motion).',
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
<Banner variant="warning">Radio silence in effect</Banner>`,
  },
]
