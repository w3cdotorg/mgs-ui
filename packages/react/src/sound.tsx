import * as React from 'react'

/**
 * Synthesized UI sound effects. Every sound is generated at runtime with the
 * Web Audio API from the recipes below: no audio file is bundled and nothing is
 * sampled from any game.
 */
export type SoundName =
  | 'cursor'
  | 'confirm'
  | 'cancel'
  | 'error'
  | 'open'
  | 'close'
  | 'toggleOn'
  | 'toggleOff'
  | 'toast'
  | 'alert'
  | 'codecRing'
  | 'codecOpen'
  | 'type'
  | 'save'

interface Tone {
  /** Start time offset in seconds. */
  at: number
  /** Duration in seconds. */
  dur: number
  freq: number
  /** Frequency at the end of the tone (glide). */
  to?: number
  type?: OscillatorType
  gain?: number
}

interface Recipe {
  tones: Tone[]
  /** Optional short noise burst (seconds). */
  noise?: { at: number; dur: number; gain: number; filter: number }
}

export const SOUND_RECIPES: Record<SoundName, Recipe> = {
  cursor: { tones: [{ at: 0, dur: 0.035, freq: 1760, type: 'square', gain: 0.18 }] },
  confirm: {
    tones: [
      { at: 0, dur: 0.05, freq: 988, type: 'square', gain: 0.2 },
      { at: 0.05, dur: 0.09, freq: 1480, type: 'square', gain: 0.2 },
    ],
  },
  cancel: {
    tones: [
      { at: 0, dur: 0.05, freq: 740, type: 'square', gain: 0.2 },
      { at: 0.05, dur: 0.08, freq: 494, type: 'square', gain: 0.2 },
    ],
  },
  error: {
    tones: [
      { at: 0, dur: 0.09, freq: 196, type: 'sawtooth', gain: 0.22 },
      { at: 0.11, dur: 0.12, freq: 185, type: 'sawtooth', gain: 0.22 },
    ],
  },
  open: { tones: [{ at: 0, dur: 0.12, freq: 420, to: 1260, type: 'triangle', gain: 0.28 }] },
  close: { tones: [{ at: 0, dur: 0.1, freq: 1100, to: 360, type: 'triangle', gain: 0.26 }] },
  toggleOn: {
    tones: [
      { at: 0, dur: 0.06, freq: 1320, type: 'square', gain: 0.16 },
      { at: 0.06, dur: 0.05, freq: 1760, type: 'square', gain: 0.14 },
    ],
  },
  toggleOff: {
    tones: [
      { at: 0, dur: 0.06, freq: 1320, type: 'square', gain: 0.16 },
      { at: 0.06, dur: 0.05, freq: 880, type: 'square', gain: 0.14 },
    ],
  },
  toast: {
    tones: [
      { at: 0, dur: 0.07, freq: 1175, type: 'sine', gain: 0.3 },
      { at: 0.08, dur: 0.07, freq: 1568, type: 'sine', gain: 0.3 },
      { at: 0.16, dur: 0.12, freq: 2093, type: 'sine', gain: 0.24 },
    ],
  },
  // Original rising "spotted" stinger: a fast upward brass-like stab with a noise hit.
  alert: {
    tones: [
      { at: 0, dur: 0.22, freq: 330, to: 660, type: 'sawtooth', gain: 0.22 },
      { at: 0, dur: 0.22, freq: 415, to: 830, type: 'sawtooth', gain: 0.18 },
      { at: 0.02, dur: 0.18, freq: 1245, type: 'square', gain: 0.08 },
    ],
    noise: { at: 0, dur: 0.12, gain: 0.25, filter: 2400 },
  },
  // Original incoming-call ring: two short alternating chirps.
  codecRing: {
    tones: [
      { at: 0, dur: 0.07, freq: 1567, type: 'square', gain: 0.14 },
      { at: 0.08, dur: 0.07, freq: 2093, type: 'square', gain: 0.14 },
      { at: 0.16, dur: 0.07, freq: 1567, type: 'square', gain: 0.14 },
      { at: 0.24, dur: 0.07, freq: 2093, type: 'square', gain: 0.14 },
    ],
  },
  codecOpen: {
    tones: [{ at: 0.02, dur: 0.18, freq: 220, to: 1760, type: 'sine', gain: 0.22 }],
    noise: { at: 0, dur: 0.16, gain: 0.18, filter: 5000 },
  },
  type: { tones: [{ at: 0, dur: 0.018, freq: 2600, type: 'square', gain: 0.07 }] },
  save: {
    tones: [
      { at: 0, dur: 0.08, freq: 784, type: 'triangle', gain: 0.26 },
      { at: 0.09, dur: 0.08, freq: 988, type: 'triangle', gain: 0.26 },
      { at: 0.18, dur: 0.08, freq: 1175, type: 'triangle', gain: 0.26 },
      { at: 0.27, dur: 0.2, freq: 1568, type: 'triangle', gain: 0.26 },
    ],
  },
}

let sharedCtx: AudioContext | null = null
let noiseBuffer: AudioBuffer | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  if (!sharedCtx) {
    try {
      sharedCtx = new Ctor()
    } catch {
      return null
    }
  }
  if (sharedCtx.state === 'suspended') sharedCtx.resume().catch(() => {})
  return sharedCtx
}

function getNoise(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  noiseBuffer = buf
  return buf
}

/** Play a sound recipe directly (outside of a provider). */
export function playSound(name: SoundName, volume = 0.4) {
  const ctx = getAudioContext()
  if (!ctx) return
  const recipe = SOUND_RECIPES[name]
  const t0 = ctx.currentTime + 0.005
  const master = ctx.createGain()
  master.gain.value = volume
  master.connect(ctx.destination)
  for (const tone of recipe.tones) {
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = tone.type ?? 'square'
    osc.frequency.setValueAtTime(tone.freq, t0 + tone.at)
    if (tone.to) osc.frequency.exponentialRampToValueAtTime(tone.to, t0 + tone.at + tone.dur)
    const peak = tone.gain ?? 0.2
    g.gain.setValueAtTime(0.0001, t0 + tone.at)
    g.gain.exponentialRampToValueAtTime(peak, t0 + tone.at + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + tone.at + tone.dur)
    osc.connect(g).connect(master)
    osc.start(t0 + tone.at)
    osc.stop(t0 + tone.at + tone.dur + 0.02)
  }
  if (recipe.noise) {
    const src = ctx.createBufferSource()
    src.buffer = getNoise(ctx)
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = recipe.noise.filter
    const g = ctx.createGain()
    const { at, dur, gain } = recipe.noise
    g.gain.setValueAtTime(gain, t0 + at)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur)
    src.connect(filter).connect(g).connect(master)
    src.start(t0 + at)
    src.stop(t0 + at + dur + 0.02)
  }
}

export interface SoundContextValue {
  enabled: boolean
  setEnabled: (enabled: boolean) => void
  volume: number
  setVolume: (volume: number) => void
  play: (sound: SoundName) => void
}

const NOOP: SoundContextValue = {
  enabled: false,
  setEnabled: () => {},
  volume: 0.4,
  setVolume: () => {},
  play: () => {},
}

const SoundContext = React.createContext<SoundContextValue>(NOOP)

export interface SoundProviderProps {
  /** Controlled enabled state. */
  enabled?: boolean
  /** Uncontrolled initial state (default: false — browsers need a user gesture anyway). */
  defaultEnabled?: boolean
  onEnabledChange?: (enabled: boolean) => void
  /** Master volume 0..1 (default 0.4). */
  volume?: number
  /** Play the cursor blip on hover/focus of `[data-mgs-sound="cursor"]` items (default: true). */
  autoCursorSound?: boolean
  children: React.ReactNode
}

export function SoundProvider({
  enabled: enabledProp,
  defaultEnabled = false,
  onEnabledChange,
  volume: volumeProp,
  autoCursorSound = true,
  children,
}: SoundProviderProps) {
  const [innerEnabled, setInnerEnabled] = React.useState(defaultEnabled)
  const [innerVolume, setInnerVolume] = React.useState(volumeProp ?? 0.4)
  const enabled = enabledProp ?? innerEnabled
  const volume = volumeProp ?? innerVolume
  const stateRef = React.useRef({ enabled, volume })
  stateRef.current = { enabled, volume }

  const setEnabled = React.useCallback(
    (next: boolean) => {
      if (enabledProp === undefined) setInnerEnabled(next)
      onEnabledChange?.(next)
    },
    [enabledProp, onEnabledChange],
  )
  const play = React.useCallback((name: SoundName) => {
    if (!stateRef.current.enabled) return
    playSound(name, stateRef.current.volume)
  }, [])

  // Delegated cursor blips: any element with data-mgs-sound="cursor".
  React.useEffect(() => {
    if (!autoCursorSound) return
    let last: Element | null = null
    const handler = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.('[data-mgs-sound="cursor"]')
      if (!el || el === last) return
      last = el
      if ((el as HTMLElement).matches(':disabled,[aria-disabled="true"]')) return
      play('cursor')
    }
    const reset = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.('[data-mgs-sound="cursor"]')
      if (el === last) last = null
    }
    document.addEventListener('pointerover', handler)
    document.addEventListener('focusin', handler)
    document.addEventListener('pointerout', reset)
    document.addEventListener('focusout', reset)
    return () => {
      document.removeEventListener('pointerover', handler)
      document.removeEventListener('focusin', handler)
      document.removeEventListener('pointerout', reset)
      document.removeEventListener('focusout', reset)
    }
  }, [autoCursorSound, play])

  const value = React.useMemo(
    () => ({ enabled, setEnabled, volume, setVolume: setInnerVolume, play }),
    [enabled, setEnabled, volume, play],
  )
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
}

/** Access the sound engine. Safe to call without a provider (no-op). */
export function useSound(): SoundContextValue {
  return React.useContext(SoundContext)
}
