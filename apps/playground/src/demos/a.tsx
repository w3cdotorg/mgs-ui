import * as React from 'react'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FrequencyInput,
  Input,
  InputGroup,
  InputGroupAddon,
  InputOTP,
  Kbd,
  Label,
  RadioGroup,
  RadioGroupItem,
  Separator,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  Textarea,
  Toggle,
} from '@w3cdotorg/mgs-ui'
import type { Demo } from '../registry'

/** Original abstract operative silhouette (generic head & shoulders). */
function Silhouette() {
  return (
    <svg viewBox="0 0 40 50" aria-hidden="true">
      <circle cx="20" cy="17" r="8" fill="currentColor" opacity="0.85" />
      <path d="M4 50c1-11 7-17 16-17s15 6 16 17z" fill="currentColor" opacity="0.6" />
      <rect x="11" y="14" width="18" height="3" fill="var(--mgs-codec-bg)" opacity="0.7" />
    </svg>
  )
}

function FieldDemo() {
  const [code, setCode] = React.useState('')
  return (
    <div className="demo-col" style={{ width: 320 }}>
      <Field>
        <FieldLabel>Callsign</FieldLabel>
        <Input placeholder="Enter callsign" value={code} onChange={(e) => setCode(e.target.value)} />
        <FieldDescription>3 to 12 characters, letters only.</FieldDescription>
        <FieldError>{code && !/^[a-z]{3,12}$/i.test(code) ? 'Invalid callsign' : null}</FieldError>
      </Field>
      <Field>
        <FieldLabel>Mission notes</FieldLabel>
        <Textarea placeholder="Objectives, contacts, extraction point..." />
      </Field>
    </div>
  )
}

function SliderDemo() {
  const [v, setV] = React.useState(60)
  return (
    <div className="demo-col" style={{ width: 340 }}>
      <Label id="vol-label">Codec volume</Label>
      <Slider value={v} onValueChange={setV} aria-labelledby="vol-label" showValue />
      <Label id="zoom-label">Scope zoom</Label>
      <Slider defaultValue={2} min={1} max={8} step={1} ticks={8} aria-labelledby="zoom-label" showValue />
      <Slider defaultValue={30} disabled aria-label="Disabled" />
    </div>
  )
}

function FrequencyDemo() {
  const [freq, setFreq] = React.useState('140.85')
  return (
    <div className="demo-col">
      <FrequencyInput value={freq} onValueChange={setFreq} />
      <span className="mgs-muted">Tuned: {freq || '---.--'}</span>
      <InputOTP length={6} separators={[2]} aria-label="Access code" />
    </div>
  )
}

export const demos: Demo[] = [
  {
    id: 'button',
    name: 'Button',
    group: 'Foundations',
    description:
      'Menu buttons with five variants and four sizes. Plays a confirm blip on click when sound is on; `cursor` adds the blinking selection arrow.',
    render: () => (
      <div className="demo-col">
        <div className="demo-row">
          <Button variant="primary">Start mission</Button>
          <Button>Continue</Button>
          <Button variant="outline">Options</Button>
          <Button variant="ghost">Briefing</Button>
          <Button variant="danger">Abort</Button>
          <Button disabled>Locked</Button>
        </div>
        <div className="demo-row" style={{ alignItems: 'center' }}>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
          <Button size="icon" aria-label="Close">
            ×
          </Button>
          <Button cursor variant="ghost">
            Load game
          </Button>
        </div>
      </div>
    ),
    code: `<Button variant="primary">Start mission</Button>
<Button variant="outline">Options</Button>
<Button variant="danger">Abort</Button>
<Button size="icon" aria-label="Close">×</Button>
<Button cursor variant="ghost">Load game</Button>`,
  },
  {
    id: 'button-group',
    name: 'Button Group',
    group: 'Foundations',
    description: 'Joins buttons into a segmented strip, horizontally or vertically.',
    render: () => (
      <div className="demo-row">
        <ButtonGroup>
          <Button>Item</Button>
          <Button>Weapon</Button>
          <Button>Map</Button>
        </ButtonGroup>
        <ButtonGroup orientation="vertical">
          <Button cursor variant="ghost">
            New game
          </Button>
          <Button cursor variant="ghost">
            Load game
          </Button>
          <Button cursor variant="ghost">
            Options
          </Button>
        </ButtonGroup>
      </div>
    ),
    code: `<ButtonGroup>
  <Button>Item</Button>
  <Button>Weapon</Button>
  <Button>Map</Button>
</ButtonGroup>`,
  },
  {
    id: 'badge',
    name: 'Badge',
    group: 'Foundations',
    description: 'Compact status tags. `dot` adds a pulsing indicator.',
    render: () => (
      <div className="demo-row" style={{ alignItems: 'center' }}>
        <Badge>Default</Badge>
        <Badge variant="accent">Equipped</Badge>
        <Badge variant="success" dot>
          Online
        </Badge>
        <Badge variant="warning">Caution</Badge>
        <Badge variant="danger" dot>
          Alert
        </Badge>
        <Badge variant="info">Intel</Badge>
        <Badge variant="outline">Rank A</Badge>
      </div>
    ),
    code: `<Badge variant="accent">Equipped</Badge>
<Badge variant="danger" dot>Alert</Badge>`,
  },
  {
    id: 'card',
    name: 'Card',
    group: 'Foundations',
    description: 'A Panel with header, content and footer slots.',
    render: () => (
      <Card style={{ width: 340 }}>
        <CardHeader>
          <CardTitle>Operation Nightjar</CardTitle>
          <CardDescription>Infiltrate the relay station and recover the data disk.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="demo-row">
            <Badge variant="warning">Difficulty: Hard</Badge>
            <Badge>Night</Badge>
          </div>
        </CardContent>
        <CardFooter>
          <Button variant="ghost" size="sm">
            Decline
          </Button>
          <Button variant="primary" size="sm">
            Accept
          </Button>
        </CardFooter>
      </Card>
    ),
    code: `<Card>
  <CardHeader>
    <CardTitle>Operation Nightjar</CardTitle>
    <CardDescription>Infiltrate the relay station.</CardDescription>
  </CardHeader>
  <CardContent>…</CardContent>
  <CardFooter><Button variant="primary">Accept</Button></CardFooter>
</Card>`,
  },
  {
    id: 'separator',
    name: 'Separator',
    group: 'Foundations',
    description: 'Thin divider lines, optionally labelled.',
    render: () => (
      <div style={{ width: 360 }}>
        <div>Primary objective</div>
        <Separator />
        <Separator label="Optional" />
        <div className="demo-row" style={{ alignItems: 'center' }}>
          <span>Item</span>
          <Separator orientation="vertical" />
          <span>Weapon</span>
          <Separator orientation="vertical" />
          <span>Map</span>
        </div>
      </div>
    ),
    code: `<Separator />
<Separator label="Optional" />
<Separator orientation="vertical" />`,
  },
  {
    id: 'kbd',
    name: 'Kbd',
    group: 'Foundations',
    description: 'Key and button hints.',
    render: () => (
      <p>
        Press <Kbd>Esc</Kbd> to open the menu, <Kbd>↑</Kbd> <Kbd>↓</Kbd> to move, <Kbd>Enter</Kbd> to confirm.
      </p>
    ),
    code: `Press <Kbd>Esc</Kbd> to open the menu`,
  },
  {
    id: 'avatar',
    name: 'Avatar',
    group: 'Foundations',
    description: 'Codec-style portrait frames with image + fallback (initials or an abstract silhouette).',
    render: () => (
      <div className="demo-row" style={{ alignItems: 'center' }}>
        <Avatar size="sm">
          <AvatarFallback>OP</AvatarFallback>
        </Avatar>
        <Avatar>
          <AvatarFallback>HQ</AvatarFallback>
        </Avatar>
        <Avatar size="lg" shape="portrait">
          <AvatarFallback>
            <Silhouette />
          </AvatarFallback>
        </Avatar>
        <Avatar size="lg">
          <AvatarImage src="data:image/png;base64,AA==" alt="" />
          <AvatarFallback>
            <Silhouette />
          </AvatarFallback>
        </Avatar>
      </div>
    ),
    code: `<Avatar><AvatarFallback>HQ</AvatarFallback></Avatar>
<Avatar size="lg" shape="portrait">
  <AvatarImage src="/portrait.png" alt="Operator" />
  <AvatarFallback>OP</AvatarFallback>
</Avatar>`,
  },
  {
    id: 'input',
    name: 'Input & Textarea',
    group: 'Forms',
    description: 'Terminal-style text entry. Combine with InputGroup for prefixes and suffixes.',
    render: () => (
      <div className="demo-col" style={{ width: 340 }}>
        <Input placeholder="Codename" />
        <Input placeholder="Invalid" invalid defaultValue="???" />
        <InputGroup>
          <InputGroupAddon>FREQ</InputGroupAddon>
          <Input defaultValue="141.12" aria-label="Frequency" />
          <InputGroupAddon>MHz</InputGroupAddon>
        </InputGroup>
        <Textarea placeholder="Transmission log…" rows={3} />
      </div>
    ),
    code: `<Input placeholder="Codename" />
<InputGroup>
  <InputGroupAddon>FREQ</InputGroupAddon>
  <Input defaultValue="141.12" aria-label="Frequency" />
  <InputGroupAddon>MHz</InputGroupAddon>
</InputGroup>
<Textarea placeholder="Transmission log…" />`,
  },
  {
    id: 'field',
    name: 'Field',
    group: 'Forms',
    description:
      'Label + control + description + error, with ids and aria-describedby / aria-invalid wired automatically.',
    render: () => <FieldDemo />,
    code: `<Field>
  <FieldLabel>Callsign</FieldLabel>
  <Input />
  <FieldDescription>3 to 12 characters.</FieldDescription>
  <FieldError>{error}</FieldError>
</Field>`,
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    group: 'Forms',
    description: 'Controlled or uncontrolled, with an indeterminate state.',
    render: () => (
      <div className="demo-col">
        {[
          ['Subtitles', true],
          ['Vibration', false],
          ['Auto-reload', 'indeterminate'],
        ].map(([label, def]) => (
          <label key={String(label)} className="demo-row" style={{ alignItems: 'center', gap: 8 }}>
            <Checkbox defaultChecked={def as boolean | 'indeterminate'} /> {label}
          </label>
        ))}
        <label htmlFor="demo-checkbox-locked" className="demo-row" style={{ alignItems: 'center', gap: 8 }}>
          <Checkbox id="demo-checkbox-locked" disabled /> <span className="mgs-muted">Locked option</span>
        </label>
      </div>
    ),
    code: `<Checkbox defaultChecked />
<Checkbox checked={value} onCheckedChange={setValue} />
<Checkbox defaultChecked="indeterminate" />`,
  },
  {
    id: 'radio-group',
    name: 'Radio Group',
    group: 'Forms',
    description: 'Single choice with roving focus: arrow keys move and select.',
    render: () => (
      <div className="demo-row" style={{ gap: 48 }}>
        <RadioGroup defaultValue="normal" aria-label="Difficulty">
          <RadioGroupItem value="easy">Very easy</RadioGroupItem>
          <RadioGroupItem value="normal">Normal</RadioGroupItem>
          <RadioGroupItem value="hard">Hard</RadioGroupItem>
          <RadioGroupItem value="extreme" disabled>
            Extreme
          </RadioGroupItem>
        </RadioGroup>
        <RadioGroup defaultValue="stereo" orientation="horizontal" aria-label="Audio">
          <RadioGroupItem value="mono">Mono</RadioGroupItem>
          <RadioGroupItem value="stereo">Stereo</RadioGroupItem>
          <RadioGroupItem value="surround">Surround</RadioGroupItem>
        </RadioGroup>
      </div>
    ),
    code: `<RadioGroup defaultValue="normal" aria-label="Difficulty">
  <RadioGroupItem value="easy">Very easy</RadioGroupItem>
  <RadioGroupItem value="normal">Normal</RadioGroupItem>
  <RadioGroupItem value="hard">Hard</RadioGroupItem>
</RadioGroup>`,
  },
  {
    id: 'switch',
    name: 'Switch',
    group: 'Forms',
    description: 'ON/OFF toggle switch with sound feedback.',
    render: () => (
      <div className="demo-col">
        <label htmlFor="demo-switch-radar" className="demo-row" style={{ alignItems: 'center', gap: 12 }}>
          <Switch id="demo-switch-radar" defaultChecked aria-label="Radar" /> Radar
        </label>
        <label htmlFor="demo-switch-nv" className="demo-row" style={{ alignItems: 'center', gap: 12 }}>
          <Switch id="demo-switch-nv" aria-label="Night vision" /> Night vision
        </label>
        <label htmlFor="demo-switch-stealth" className="demo-row" style={{ alignItems: 'center', gap: 12 }}>
          <Switch id="demo-switch-stealth" disabled aria-label="Stealth" />{' '}
          <span className="mgs-muted">Stealth (locked)</span>
        </label>
      </div>
    ),
    code: `<Switch checked={radar} onCheckedChange={setRadar} aria-label="Radar" />`,
  },
  {
    id: 'toggle',
    name: 'Toggle',
    group: 'Forms',
    description: 'A two-state button (aria-pressed).',
    render: () => (
      <div className="demo-row">
        <Toggle defaultPressed>Crouch</Toggle>
        <Toggle>Silencer</Toggle>
        <Toggle size="sm">Scope</Toggle>
      </div>
    ),
    code: `<Toggle pressed={crouch} onPressedChange={setCrouch}>Crouch</Toggle>`,
  },
  {
    id: 'slider',
    name: 'Slider',
    group: 'Forms',
    description: 'Segmented range slider. Arrows, PageUp/PageDown, Home/End; optional ticks and value readout.',
    render: () => <SliderDemo />,
    code: `<Slider value={volume} onValueChange={setVolume} aria-label="Codec volume" showValue />
<Slider min={1} max={8} step={1} ticks={8} aria-label="Zoom" />`,
  },
  {
    id: 'frequency-input',
    name: 'Input OTP & Frequency Input',
    group: 'Forms',
    description:
      'Digit-slot entry backed by one native input. FrequencyInput formats a codec frequency like 140.85; InputOTP is the generic version.',
    render: () => <FrequencyDemo />,
    code: `<FrequencyInput value={freq} onValueChange={setFreq} />
<InputOTP length={6} separators={[2]} onComplete={submit} />`,
  },
  {
    id: 'alert',
    name: 'Alert',
    group: 'Feedback',
    description: 'Inline messages in four severities. Warning and danger use role="alert".',
    render: () => (
      <div className="demo-col" style={{ width: 460 }}>
        <Alert variant="info">
          <AlertTitle>Incoming transmission</AlertTitle>
          <AlertDescription>Support team is standing by on the secure channel.</AlertDescription>
        </Alert>
        <Alert variant="success">
          <AlertTitle>Game saved</AlertTitle>
          <AlertDescription>Progress recorded to slot 02.</AlertDescription>
        </Alert>
        <Alert variant="warning">
          <AlertTitle>Low battery</AlertTitle>
          <AlertDescription>Goggles will shut down in 30 seconds.</AlertDescription>
        </Alert>
        <Alert variant="danger">
          <AlertTitle>Intruder detected</AlertTitle>
          <AlertDescription>Reinforcements are on the way.</AlertDescription>
        </Alert>
      </div>
    ),
    code: `<Alert variant="danger">
  <AlertTitle>Intruder detected</AlertTitle>
  <AlertDescription>Reinforcements are on the way.</AlertDescription>
</Alert>`,
  },
  {
    id: 'spinner',
    name: 'Spinner',
    group: 'Feedback',
    description: 'Loading indicators: signal bars or a radar sweep.',
    render: () => (
      <div className="demo-row" style={{ alignItems: 'center', gap: 32 }}>
        <Spinner size="sm" />
        <Spinner />
        <Spinner size="lg" />
        <Spinner variant="radar" size="sm" />
        <Spinner variant="radar" />
        <Spinner variant="radar" size="lg" label="Scanning" />
      </div>
    ),
    code: `<Spinner />
<Spinner variant="radar" size="lg" label="Scanning" />`,
  },
  {
    id: 'skeleton',
    name: 'Skeleton',
    group: 'Feedback',
    description: 'Scanning placeholders while data decrypts.',
    render: () => (
      <div className="demo-row" style={{ alignItems: 'center' }}>
        <Skeleton width={56} height={56} />
        <div style={{ width: 260 }}>
          <Skeleton text width="70%" />
          <Skeleton text />
          <Skeleton text width="40%" />
        </div>
      </div>
    ),
    code: `<Skeleton width={56} height={56} />
<Skeleton text width="70%" />`,
  },
]
