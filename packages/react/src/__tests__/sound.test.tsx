import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { SOUND_RECIPES, SoundProvider, playSound, useSound, type SoundName } from '../index'

const NAMES = Object.keys(SOUND_RECIPES) as SoundName[]

/* A recording stand-in for the Web Audio API (jsdom has none). */
function node() {
  return { connect: vi.fn((next: unknown) => next) }
}
function param() {
  return { value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }
}
const makeOscillator = () => ({
  ...node(),
  type: 'sine' as OscillatorType,
  frequency: param(),
  start: vi.fn(),
  stop: vi.fn(),
})
const makeGain = () => ({ ...node(), gain: param() })
const makeSource = () => ({ ...node(), buffer: null as unknown, start: vi.fn(), stop: vi.fn() })
const makeFilter = () => ({ ...node(), type: '', frequency: { value: 0 } })

class FakeAudioContext {
  static instances: FakeAudioContext[] = []
  currentTime = 10
  sampleRate = 8000
  state: 'suspended' | 'running' = 'suspended'
  destination = { name: 'destination' }
  resume = vi.fn(() => {
    this.state = 'running'
    return Promise.resolve()
  })
  oscillators: Array<ReturnType<typeof makeOscillator>> = []
  gains: Array<ReturnType<typeof makeGain>> = []
  sources: Array<ReturnType<typeof makeSource>> = []
  filters: Array<ReturnType<typeof makeFilter>> = []
  constructor() {
    FakeAudioContext.instances.push(this)
  }
  createOscillator() {
    const osc = makeOscillator()
    this.oscillators.push(osc)
    return osc
  }
  createGain() {
    const gain = makeGain()
    this.gains.push(gain)
    return gain
  }
  createBuffer(_channels: number, length: number, sampleRate: number) {
    const data = new Float32Array(length)
    return { sampleRate, length, getChannelData: () => data }
  }
  createBufferSource() {
    const source = makeSource()
    this.sources.push(source)
    return source
  }
  createBiquadFilter() {
    const filter = makeFilter()
    this.filters.push(filter)
    return filter
  }
}
const ctx = () => FakeAudioContext.instances[0]
const reset = () => {
  for (const c of FakeAudioContext.instances) {
    c.oscillators.length = 0
    c.gains.length = 0
    c.sources.length = 0
    c.filters.length = 0
  }
}

describe('SOUND_RECIPES', () => {
  it('defines every sound the components use', () => {
    expect(NAMES.sort()).toEqual(
      [
        'alert',
        'cancel',
        'close',
        'codecOpen',
        'codecRing',
        'confirm',
        'cursor',
        'error',
        'open',
        'save',
        'toast',
        'toggleOff',
        'toggleOn',
        'type',
      ].sort(),
    )
  })

  it.each(NAMES)('%s is a short, audible, well-formed recipe', (name) => {
    const recipe = SOUND_RECIPES[name]
    expect(recipe.tones.length).toBeGreaterThan(0)
    let end = 0
    for (const tone of recipe.tones) {
      expect(tone.at).toBeGreaterThanOrEqual(0)
      expect(tone.dur).toBeGreaterThan(0)
      expect(tone.freq).toBeGreaterThan(20)
      expect(tone.freq).toBeLessThan(20000)
      if (tone.to !== undefined) expect(tone.to).toBeGreaterThan(0)
      if (tone.gain !== undefined) {
        expect(tone.gain).toBeGreaterThan(0)
        expect(tone.gain).toBeLessThanOrEqual(1)
      }
      end = Math.max(end, tone.at + tone.dur)
    }
    if (recipe.noise) {
      expect(recipe.noise.dur).toBeGreaterThan(0)
      // The shared noise buffer is half a second long.
      expect(recipe.noise.dur).toBeLessThanOrEqual(0.5)
      end = Math.max(end, recipe.noise.at + recipe.noise.dur)
    }
    expect(end).toBeLessThan(1)
  })
})

describe('without Web Audio support', () => {
  // Runs first: the engine has not created a context yet and jsdom provides none.
  it('playSound is a silent no-op', () => {
    expect('AudioContext' in window).toBe(false)
    expect(() => playSound('confirm')).not.toThrow()
  })

  it('useSound outside a provider is a disabled no-op', () => {
    const { result } = renderHook(() => useSound())
    expect(result.current.enabled).toBe(false)
    expect(() => {
      result.current.play('cursor')
      result.current.setEnabled(true)
      result.current.setVolume(1)
    }).not.toThrow()
    expect(result.current.enabled).toBe(false)
  })

  it('an enabled provider does not throw either', () => {
    const { result } = renderHook(() => useSound(), {
      wrapper: ({ children }) => <SoundProvider defaultEnabled>{children}</SoundProvider>,
    })
    expect(() => result.current.play('alert')).not.toThrow()
  })
})

describe('with Web Audio', () => {
  beforeAll(() => {
    ;(window as unknown as { AudioContext: unknown }).AudioContext = FakeAudioContext
  })
  afterAll(() => {
    delete (window as unknown as { AudioContext?: unknown }).AudioContext
  })
  beforeEach(reset)

  describe('playSound', () => {
    it('creates one shared context and resumes it when suspended', () => {
      playSound('cursor')
      expect(FakeAudioContext.instances).toHaveLength(1)
      expect(ctx().resume).toHaveBeenCalledOnce()
      playSound('cursor')
      expect(FakeAudioContext.instances).toHaveLength(1)
      // Already running: no second resume.
      expect(ctx().resume).toHaveBeenCalledOnce()
    })

    it('schedules one oscillator per tone through a master gain at the given volume', () => {
      playSound('confirm', 0.25)
      const tones = SOUND_RECIPES.confirm.tones
      expect(ctx().oscillators).toHaveLength(tones.length)
      const master = ctx().gains[0]
      expect(master.gain.value).toBe(0.25)
      expect(master.connect).toHaveBeenCalledWith(ctx().destination)
      ctx().oscillators.forEach((osc, i) => {
        expect(osc.type).toBe(tones[i].type)
        expect(osc.frequency.setValueAtTime).toHaveBeenCalledWith(tones[i].freq, expect.any(Number))
        expect(osc.start).toHaveBeenCalledOnce()
        expect(osc.stop).toHaveBeenCalledOnce()
        const startAt = osc.start.mock.calls[0][0] as number
        const stopAt = osc.stop.mock.calls[0][0] as number
        expect(startAt).toBeCloseTo(ctx().currentTime + 0.005 + tones[i].at, 5)
        expect(stopAt).toBeGreaterThan(startAt + tones[i].dur - 1e-9)
      })
    })

    it('defaults the volume to 0.4', () => {
      playSound('cursor')
      expect(ctx().gains[0].gain.value).toBe(0.4)
    })

    it('glides the pitch for tones with a target frequency', () => {
      playSound('open')
      const tone = SOUND_RECIPES.open.tones[0]
      expect(ctx().oscillators[0].frequency.exponentialRampToValueAtTime).toHaveBeenCalledWith(
        tone.to,
        expect.any(Number),
      )
      reset()
      playSound('cursor')
      expect(ctx().oscillators[0].frequency.exponentialRampToValueAtTime).not.toHaveBeenCalled()
    })

    it('shapes each tone with an attack and a release so it never clicks', () => {
      playSound('cursor')
      const envelope = ctx().gains[1].gain
      expect(envelope.setValueAtTime).toHaveBeenCalledWith(0.0001, expect.any(Number))
      expect(envelope.exponentialRampToValueAtTime).toHaveBeenCalledTimes(2)
      expect(envelope.exponentialRampToValueAtTime.mock.calls[0][0]).toBe(SOUND_RECIPES.cursor.tones[0].gain)
      expect(envelope.exponentialRampToValueAtTime.mock.calls[1][0]).toBe(0.0001)
    })

    it('adds a filtered noise burst for recipes that have one', () => {
      playSound('alert')
      const noise = SOUND_RECIPES.alert.noise!
      expect(ctx().sources).toHaveLength(1)
      expect(ctx().sources[0].buffer).not.toBeNull()
      expect(ctx().sources[0].start).toHaveBeenCalledOnce()
      expect(ctx().filters[0].type).toBe('bandpass')
      expect(ctx().filters[0].frequency.value).toBe(noise.filter)
      reset()
      playSound('confirm')
      expect(ctx().sources).toHaveLength(0)
    })

    it('reuses the generated noise buffer', () => {
      playSound('alert')
      const first = ctx().sources[0].buffer
      playSound('codecOpen')
      expect(ctx().sources[1].buffer).toBe(first)
    })

    it.each(NAMES)('plays "%s" with the expected number of voices', (name) => {
      playSound(name)
      expect(ctx().oscillators).toHaveLength(SOUND_RECIPES[name].tones.length)
      expect(ctx().sources).toHaveLength(SOUND_RECIPES[name].noise ? 1 : 0)
    })
  })

  describe('SoundProvider', () => {
    function Probe() {
      const sound = useSound()
      return (
        <>
          <output>{`${sound.enabled}|${sound.volume}`}</output>
          <button onClick={() => sound.play('confirm')}>Play</button>
          <button onClick={() => sound.setEnabled(!sound.enabled)}>Toggle</button>
          <button onClick={() => sound.setVolume(0.9)}>Loud</button>
        </>
      )
    }
    const state = () => screen.getByRole('status').textContent
    const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

    it('is off by default, so play does nothing', () => {
      render(
        <SoundProvider>
          <Probe />
        </SoundProvider>,
      )
      expect(state()).toBe('false|0.4')
      click('Play')
      expect(ctx().oscillators).toHaveLength(0)
    })

    it('plays once enabled and stops when disabled again', () => {
      const onEnabledChange = vi.fn()
      render(
        <SoundProvider onEnabledChange={onEnabledChange}>
          <Probe />
        </SoundProvider>,
      )
      click('Toggle')
      expect(onEnabledChange).toHaveBeenLastCalledWith(true)
      expect(state()).toBe('true|0.4')
      click('Play')
      expect(ctx().oscillators).toHaveLength(SOUND_RECIPES.confirm.tones.length)
      reset()
      click('Toggle')
      click('Play')
      expect(ctx().oscillators).toHaveLength(0)
    })

    it('honours defaultEnabled', () => {
      render(
        <SoundProvider defaultEnabled>
          <Probe />
        </SoundProvider>,
      )
      click('Play')
      expect(ctx().oscillators.length).toBeGreaterThan(0)
    })

    it('can be controlled through enabled / onEnabledChange', () => {
      const onEnabledChange = vi.fn()
      const { rerender } = render(
        <SoundProvider enabled={false} onEnabledChange={onEnabledChange}>
          <Probe />
        </SoundProvider>,
      )
      click('Toggle')
      expect(onEnabledChange).toHaveBeenCalledExactlyOnceWith(true)
      expect(state()).toBe('false|0.4')
      click('Play')
      expect(ctx().oscillators).toHaveLength(0)
      rerender(
        <SoundProvider enabled onEnabledChange={onEnabledChange}>
          <Probe />
        </SoundProvider>,
      )
      click('Play')
      expect(ctx().oscillators.length).toBeGreaterThan(0)
    })

    it('plays at the volume prop, or at the volume set through the hook', () => {
      const { unmount } = render(
        <SoundProvider defaultEnabled volume={0.1}>
          <Probe />
        </SoundProvider>,
      )
      click('Play')
      expect(ctx().gains[0].gain.value).toBe(0.1)
      unmount()
      reset()
      render(
        <SoundProvider defaultEnabled>
          <Probe />
        </SoundProvider>,
      )
      click('Loud')
      expect(state()).toBe('true|0.9')
      click('Play')
      expect(ctx().gains[0].gain.value).toBe(0.9)
    })
  })

  describe('delegated cursor blips', () => {
    function Menu({ auto, enabled = true }: { auto?: boolean; enabled?: boolean }) {
      return (
        <SoundProvider enabled={enabled} autoCursorSound={auto}>
          <button data-mgs-sound="cursor">
            <span>Item one</span>
          </button>
          <button data-mgs-sound="cursor">Item two</button>
          <button data-mgs-sound="cursor" disabled>
            Locked
          </button>
          <div data-mgs-sound="cursor" aria-disabled="true">
            Soft locked
          </div>
          <button>Plain</button>
        </SoundProvider>
      )
    }
    const blips = () => ctx().oscillators.length

    it('plays once when the pointer enters a marked element, including via a child', () => {
      render(<Menu />)
      fireEvent.pointerOver(screen.getByText('Item one'))
      expect(blips()).toBe(1)
      // Moving within the same element does not repeat the sound.
      fireEvent.pointerOver(screen.getByText('Item one').parentElement!)
      expect(blips()).toBe(1)
    })

    it('plays again for another element or after leaving and coming back', () => {
      render(<Menu />)
      fireEvent.pointerOver(screen.getByText('Item two'))
      fireEvent.pointerOver(screen.getByText('Item one'))
      expect(blips()).toBe(2)
      fireEvent.pointerOut(screen.getByText('Item one'))
      fireEvent.pointerOver(screen.getByText('Item one'))
      expect(blips()).toBe(3)
    })

    it('plays on keyboard focus', () => {
      render(<Menu />)
      act(() => screen.getByText('Item two').focus())
      expect(blips()).toBe(1)
      act(() => screen.getByText('Item two').blur())
      act(() => screen.getByText('Item two').focus())
      expect(blips()).toBe(2)
    })

    it('ignores unmarked and disabled elements', () => {
      render(<Menu />)
      fireEvent.pointerOver(screen.getByText('Plain'))
      fireEvent.pointerOver(screen.getByText('Locked'))
      fireEvent.pointerOver(screen.getByText('Soft locked'))
      expect(blips()).toBe(0)
    })

    it('stays silent when the provider is disabled or autoCursorSound is off', () => {
      const { unmount } = render(<Menu enabled={false} />)
      fireEvent.pointerOver(screen.getByText('Item two'))
      expect(blips()).toBe(0)
      unmount()
      render(<Menu auto={false} />)
      fireEvent.pointerOver(screen.getByText('Item two'))
      expect(blips()).toBe(0)
    })

    it('removes its listeners on unmount', () => {
      const { unmount } = render(<Menu />)
      unmount()
      const stray = document.createElement('button')
      stray.dataset.mgsSound = 'cursor'
      document.body.appendChild(stray)
      fireEvent.pointerOver(stray)
      expect(blips()).toBe(0)
      stray.remove()
    })
  })
})
