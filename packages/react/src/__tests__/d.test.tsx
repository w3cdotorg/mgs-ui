import { act, fireEvent, render, screen } from '@testing-library/react'
import {
  AlertStatus,
  Banner,
  Codec,
  ItemSelector,
  MgsIcons,
  MissionBriefing,
  Radar,
  SaveList,
  StatusHUD,
  Typewriter,
} from '../index'

describe('batch D — tactical', () => {
  it('Codec shows frequency, ringing CALL and signal', () => {
    const { rerender } = render(
      <Codec frequency={140.5} status="ringing" left={{ name: 'Kestrel' }} right={{ name: 'Overwatch' }} />,
    )
    expect(screen.getByText('140.50')).toBeInTheDocument()
    expect(screen.getByText('Call')).toBeInTheDocument()
    rerender(
      <Codec
        frequency="141.12"
        status="connected"
        speaker="left"
        left={{ name: 'Kestrel' }}
        right={{ name: 'Overwatch' }}
      />,
    )
    expect(screen.getByRole('img', { name: 'Signal 5 of 5' })).toBeInTheDocument()
    expect(screen.getByText('Kestrel').closest('.mgs-codec-portrait')).toHaveClass('is-speaking')
  })

  it('Typewriter reveals over time, exposes full text and skips on Enter', () => {
    vi.useFakeTimers()
    const onDone = vi.fn()
    render(<Typewriter text="Stand by" speed={10} onDone={onDone} sound={false} />)
    // full text for assistive tech from the start
    expect(screen.getByText('Stand by')).toHaveClass('mgs-sr-only')
    act(() => {
      vi.advanceTimersByTime(25)
    })
    const visible = document.querySelector('.mgs-typewriter__visible')!
    expect(visible.textContent!.length).toBeGreaterThan(0)
    expect(visible.textContent!.length).toBeLessThan(8)
    fireEvent.keyDown(document.querySelector('.mgs-typewriter')!, { key: 'Enter' })
    expect(visible.textContent).toBe('Stand by')
    expect(onDone).toHaveBeenCalledTimes(1)
    vi.useRealTimers()
  })

  it('Radar describes contacts and jamming', () => {
    const { rerender } = render(
      <Radar
        enemies={[
          { x: 0, y: -10, state: 'alert' },
          { x: 500, y: 0 },
        ]}
      />,
    )
    expect(screen.getByRole('img', { name: 'Radar: 1 contacts, 1 on alert' })).toBeInTheDocument()
    rerender(<Radar jammed />)
    expect(screen.getByRole('img', { name: 'Radar: Radar jammed' })).toBeInTheDocument()
    expect(screen.getByText('JAMMING')).toBeInTheDocument()
  })

  it('AlertStatus counts down and expires', () => {
    vi.useFakeTimers()
    const onExpire = vi.fn()
    render(<AlertStatus mode="alert" seconds={1} onExpire={onExpire} />)
    expect(screen.getByRole('status')).toHaveTextContent('alert')
    act(() => {
      vi.advanceTimersByTime(1200)
    })
    expect(onExpire).toHaveBeenCalledTimes(1)
    expect(screen.getByText('00.00')).toBeInTheDocument()
    vi.useRealTimers()
  })

  it('ItemSelector cycles with arrows and equips with Enter', () => {
    const onEquip = vi.fn()
    render(
      <ItemSelector
        items={[
          { id: 'ration', name: 'Ration', icon: <MgsIcons.Ration />, count: 3 },
          { id: 'box', name: 'Box' },
        ]}
        onEquip={onEquip}
      />,
    )
    const options = screen.getAllByRole('option')
    expect(options).toHaveLength(3) // NONE + 2
    expect(options[0]).toHaveAttribute('aria-selected', 'true')
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'ArrowRight' })
    expect(screen.getAllByRole('option')[1]).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('3')).toHaveClass('mgs-item-slot__count')
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'ArrowLeft' })
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'ArrowLeft' })
    expect(screen.getAllByRole('option')[2]).toHaveAttribute('aria-selected', 'true')
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Enter' })
    expect(onEquip).toHaveBeenCalledWith('box')
  })

  it('StatusHUD renders gauges as meters', () => {
    render(<StatusHUD life={20} maxLife={100} secondary={50} weapon={null} item={{ id: 'r', name: 'Ration' }} />)
    expect(screen.getByRole('meter', { name: 'Life' })).toHaveAttribute('aria-valuenow', '20')
    expect(screen.getByRole('meter', { name: 'O2' })).toBeInTheDocument()
    expect(screen.getByText('Ration')).toBeInTheDocument()
    expect(screen.getByText('No weapon')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Weapon' })).toBeInTheDocument()
  })

  it('MissionBriefing lists objectives with status text', () => {
    render(<MissionBriefing title="Glass Heron" stamp objectives={[{ label: 'Reach dock', status: 'done' }]} />)
    expect(screen.getByRole('heading', { name: 'Glass Heron' })).toBeInTheDocument()
    expect(screen.getByRole('listitem')).toHaveTextContent('Complete')
    expect(screen.getByText('Classified')).toBeInTheDocument()
  })

  it('SaveList moves with arrows and confirms with Enter', () => {
    const onConfirm = vi.fn()
    render(
      <SaveList
        saves={[
          { id: 'a', slot: 1, location: 'Dock' },
          { id: 'b', slot: 2, empty: true },
        ]}
        onConfirm={onConfirm}
      />,
    )
    expect(screen.getByText('01')).toBeInTheDocument()
    expect(screen.getByText('No data')).toBeInTheDocument()
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'ArrowDown' })
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Enter' })
    expect(onConfirm).toHaveBeenCalledWith(expect.objectContaining({ id: 'b' }))
  })

  it('Banner is a status region and duplicates text only for marquee', () => {
    render(
      <Banner marquee variant="danger">
        Intruder
      </Banner>,
    )
    expect(screen.getByRole('status')).toHaveClass('mgs-banner--danger')
    expect(screen.getAllByText('Intruder')).toHaveLength(2)
  })
})
