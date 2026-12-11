import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  AlertStatus,
  CAMO_PATTERNS,
  CamoIndex,
  CamoList,
  Codec,
  CodecPortrait,
  CureStatus,
  EquipInfo,
  ItemSelector,
  ItemSlot,
  LifeBar,
  OptionAction,
  OptionMenu,
  OptionRow,
  PauseOverlay,
  Radar,
  SaveList,
  StatusHUD,
  Subtitle,
  SurvivalMenu,
  Typewriter,
  formatCamoValue,
} from '../index'

describe('Codec', () => {
  it('lights PTT only while someone speaks and scales the signal meter', () => {
    const { rerender, container } = render(
      <Codec frequency={140.85} left={{ name: 'A' }} right={{ name: 'B' }} sound={false} />,
    )
    expect(container.querySelector('.mgs-codec__ptt')).not.toHaveClass('is-on')
    expect(container.querySelectorAll('.mgs-codec__bar.is-on')).toHaveLength(6)
    rerender(
      <Codec frequency={140.85} left={{ name: 'A' }} right={{ name: 'B' }} speaker="right" signal={0} sound={false} />,
    )
    expect(container.querySelector('.mgs-codec__ptt')).toHaveClass('is-on')
    expect(container.querySelectorAll('.mgs-codec__bar.is-on')).toHaveLength(0)
    expect(screen.getByRole('img', { name: 'Signal 0 of 5' })).toBeInTheDocument()
    expect(screen.getByText('B').closest('.mgs-codec-portrait')).toHaveClass('is-speaking')
  })

  it('keeps the readout separate from its LCD ghost and names the group', () => {
    const { container } = render(<Codec frequency="141.12" left={{ name: 'A' }} sound={false} />)
    expect(screen.getByRole('group', { name: 'Codec 141.12' })).toBeInTheDocument()
    expect(container.querySelector('.mgs-codec__freq-ghost')).toHaveTextContent('888.88')
    expect(container.querySelector('.mgs-codec__freq-ghost')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelector('.mgs-codec__freq-value')).toHaveTextContent('141.12')
  })

  it('renders a single-portrait call with a pager when `right` is omitted', () => {
    const { container } = render(<Codec frequency={140.85} left={{ name: 'Overwatch' }} pager="02/04" sound={false} />)
    expect(container.firstChild).toHaveClass('mgs-codec--single')
    expect(container.querySelectorAll('.mgs-codec-portrait')).toHaveLength(1)
    expect(container.querySelector('.mgs-codec__pager')).toHaveTextContent('02/04')
  })

  it('shows static instead of the remote portrait while ringing, and standby when idle', () => {
    const { rerender, container } = render(
      <Codec frequency={140.85} status="ringing" left={{ name: 'A' }} right={{ name: 'B' }} sound={false} />,
    )
    expect(container.querySelector('.mgs-codec__right .mgs-codec-portrait')).toHaveClass('is-no-signal')
    expect(screen.getByText('No signal')).toBeInTheDocument()
    rerender(<Codec frequency={140.85} status="idle" left={{ name: 'A' }} right={{ name: 'B' }} sound={false} />)
    expect(screen.getByText('Standby')).toBeInTheDocument()
    expect(container.querySelector('.mgs-codec__right .mgs-codec-portrait')).not.toHaveClass('is-no-signal')
  })

  it('CodecPortrait prefers custom art over the default silhouette', () => {
    const { container, rerender } = render(<CodecPortrait name="X" />)
    expect(container.querySelector('.mgs-codec-portrait__silhouette')).toBeInTheDocument()
    rerender(<CodecPortrait name="X" portrait={<img src="data:," alt="custom" />} />)
    expect(container.querySelector('.mgs-codec-portrait__silhouette')).not.toBeInTheDocument()
    expect(screen.getByAltText('custom')).toBeInTheDocument()
  })
})

describe('Typewriter / Subtitle', () => {
  it('skips on click and reports completion once', () => {
    vi.useFakeTimers()
    const onDone = vi.fn()
    const { container } = render(<Typewriter text="Hold position" speed={20} onDone={onDone} sound={false} />)
    fireEvent.click(container.querySelector('.mgs-typewriter')!)
    expect(container.querySelector('.mgs-typewriter__visible')!.textContent).toBe('Hold position')
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(onDone).toHaveBeenCalledTimes(1)
    vi.useRealTimers()
  })

  it('Subtitle labels the speaker and is a polite live region', () => {
    const { container } = render(<Subtitle speaker="Overwatch" text="Go" sound={false} />)
    expect(container.firstChild).toHaveAttribute('aria-live', 'polite')
    expect(screen.getByText('Overwatch')).toHaveClass('mgs-subtitle__speaker')
  })
})

describe('AlertStatus', () => {
  it('follows a controlled `remaining` without running its own timer', () => {
    vi.useFakeTimers()
    const onExpire = vi.fn()
    render(<AlertStatus mode="evasion" remaining={43.35} onExpire={onExpire} sound={false} />)
    expect(screen.getByText('43.35')).toBeInTheDocument()
    expect(screen.getByRole('timer', { name: '44 seconds' })).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(screen.getByText('43.35')).toBeInTheDocument()
    expect(onExpire).not.toHaveBeenCalled()
    vi.useRealTimers()
  })

  it('counts down while in a timed mode and restarts when the mode changes', () => {
    vi.useFakeTimers()
    const { rerender } = render(<AlertStatus mode="alert" seconds={10} sound={false} />)
    act(() => {
      vi.advanceTimersByTime(4000)
    })
    const before = Number(document.querySelector('.mgs-alert-status__value')!.textContent)
    expect(before).toBeGreaterThan(5)
    expect(before).toBeLessThan(6.5)
    rerender(<AlertStatus mode="evasion" seconds={10} sound={false} />)
    expect(Number(document.querySelector('.mgs-alert-status__value')!.textContent)).toBeGreaterThan(9.5)
    expect(screen.getByRole('status')).toHaveClass('mgs-alert-status--evasion')
    vi.useRealTimers()
  })

  it('shows no countdown when clear and accepts a custom label', () => {
    render(<AlertStatus mode="clear" label="All clear" />)
    expect(screen.getByRole('status')).toHaveTextContent('All clear')
    expect(screen.queryByRole('timer')).not.toBeInTheDocument()
  })
})

describe('Radar', () => {
  it('draws the sample walls by default and custom walls in radar units', () => {
    const { container, rerender } = render(<Radar />)
    expect(container.querySelectorAll('.mgs-radar__walls polyline').length).toBeGreaterThan(2)
    rerender(
      <Radar
        range={100}
        walls={[
          [
            [-100, 0],
            [100, 0],
          ],
        ]}
      />,
    )
    const lines = container.querySelectorAll('.mgs-radar__walls polyline')
    expect(lines).toHaveLength(1)
    expect(lines[0]).toHaveAttribute('points', '0,50 100,50')
  })

  it('marks enemy states, skips cones on request and hides everything when jammed', () => {
    const { container, rerender } = render(
      <Radar
        enemies={[
          { x: 10, y: 10, state: 'caution' },
          { x: -10, y: 0, cone: false },
        ]}
      />,
    )
    expect(container.querySelectorAll('.mgs-radar__enemy')).toHaveLength(2)
    expect(container.querySelector('.mgs-radar__enemy.is-caution')).toBeInTheDocument()
    expect(container.querySelectorAll('.mgs-radar__cone')).toHaveLength(1)
    rerender(<Radar jammed enemies={[{ x: 10, y: 10 }]} />)
    expect(container.querySelector('.mgs-radar__enemy')).not.toBeInTheDocument()
    expect(container.querySelector('.mgs-radar__walls')).not.toBeInTheDocument()
  })
})

describe('ItemSelector / ItemSlot', () => {
  const items = [
    { id: 'card', name: 'Card', countLabel: 'LV.4' },
    { id: 'ration', name: 'Ration', count: 1, max: 5 },
    { id: 'gun', name: 'Sidearm', count: 12, max: 25, ticks: true },
    { id: 'jam', name: 'Jammed', disabled: true },
  ]

  it('formats counts, flags low stock and draws ammo ticks', () => {
    const { container } = render(<ItemSelector items={items} allowNone={false} />)
    expect(screen.getByText('LV.4')).toBeInTheDocument()
    expect(screen.getByText('1/5')).toHaveClass('is-low')
    expect(screen.getByText('12/25')).not.toHaveClass('is-low')
    expect(container.querySelectorAll('.mgs-item-slot__ticks > i')).toHaveLength(25)
    expect(container.querySelectorAll('.mgs-item-slot__ticks > i.is-on')).toHaveLength(12)
  })

  it('lays the corner menu out as a column plus a bottom row and cycles with any arrow', () => {
    const onValueChange = vi.fn()
    render(
      <ItemSelector layout="corner" columnCount={2} items={items} allowNone={false} onValueChange={onValueChange} />,
    )
    const list = screen.getByRole('listbox')
    expect(list).toHaveClass('mgs-item-selector--corner')
    expect(list).not.toHaveAttribute('aria-orientation')
    const options = screen.getAllByRole('option')
    expect(options[0]).toHaveStyle({ gridColumn: '1', gridRow: '1' })
    expect(options[1]).toHaveStyle({ gridColumn: '1', gridRow: '2' })
    expect(options[2]).toHaveStyle({ gridColumn: '1', gridRow: '3' })
    expect(options[3]).toHaveStyle({ gridColumn: '2', gridRow: '3' })
    fireEvent.keyDown(list, { key: 'ArrowDown' })
    fireEvent.keyDown(list, { key: 'ArrowRight' })
    expect(onValueChange).toHaveBeenLastCalledWith('gun')
    expect(document.activeElement).toBe(screen.getAllByRole('option')[2])
    fireEvent.keyDown(list, { key: 'Home' })
    expect(onValueChange).toHaveBeenLastCalledWith('card')
  })

  it('refuses to equip a disabled item and equips on a second click', async () => {
    const user = userEvent.setup()
    const onEquip = vi.fn()
    render(<ItemSelector items={items} allowNone={false} defaultValue="jam" onEquip={onEquip} />)
    fireEvent.keyDown(screen.getByRole('listbox'), { key: 'Enter' })
    expect(onEquip).not.toHaveBeenCalled()
    const ration = screen.getByRole('option', { name: /Ration/ })
    await user.click(ration)
    expect(ration).toHaveAttribute('aria-selected', 'true')
    expect(onEquip).not.toHaveBeenCalled()
    await user.click(ration)
    expect(onEquip).toHaveBeenCalledWith('ration')
  })

  it('ItemSlot names the empty box and can hide the name', () => {
    const { rerender, container } = render(<ItemSlot item={null} emptyLabel="No item" />)
    expect(screen.getByText('No item')).toBeInTheDocument()
    expect(container.firstChild).toHaveClass('is-empty')
    rerender(<ItemSlot item={{ id: 'a', name: 'Scope', equipped: true }} showName={false} />)
    expect(screen.queryByText('Scope')).not.toBeInTheDocument()
    expect(screen.getByText('EQ')).toBeInTheDocument()
  })
})

describe('LifeBar / StatusHUD', () => {
  it('segments stamina by default and accepts a custom count', () => {
    const { container, rerender } = render(<LifeBar variant="stamina" value={50} />)
    expect(container.firstChild).toHaveClass('mgs-life-bar--segmented')
    expect((container.firstChild as HTMLElement).style.getPropertyValue('--_segments')).toBe('4')
    rerender(<LifeBar value={50} segments={10} />)
    expect((container.firstChild as HTMLElement).style.getPropertyValue('--_segments')).toBe('10')
    rerender(<LifeBar value={50} />)
    expect(container.firstChild).not.toHaveClass('mgs-life-bar--segmented')
  })

  it('keeps a hidden label as the accessible name and clamps the value', () => {
    render(<LifeBar variant="stamina" value={140} max={100} label="Stamina" hideLabel />)
    const meter = screen.getByRole('meter', { name: 'Stamina' })
    expect(meter).toHaveAttribute('aria-valuenow', '100')
    expect(screen.getByText('Stamina')).toHaveClass('mgs-sr-only')
  })

  it('StatusHUD builds on LifeBar, shows only the requested slots and names the gauge', () => {
    const { container } = render(
      <StatusHUD
        life={10}
        name="Kestrel"
        secondary={40}
        secondaryVariant="stamina"
        item={{ id: 'r', name: 'Ration', count: 1, max: 2 }}
      />,
    )
    expect(container.querySelectorAll('.mgs-life-bar')).toHaveLength(2)
    const life = screen.getByRole('meter', { name: 'Kestrel' })
    expect(life).toHaveAttribute('aria-valuetext', '10 of 100, critical')
    expect(screen.getByRole('meter', { name: 'Stamina' })).toHaveAttribute('aria-valuenow', '40')
    expect(screen.getByRole('group', { name: 'Item' })).toHaveTextContent('Ration')
    expect(screen.queryByRole('group', { name: 'Weapon' })).not.toBeInTheDocument()
  })
})

describe('EquipInfo / PauseOverlay', () => {
  it('EquipInfo is a labelled region with a caption and bracketed title', () => {
    render(
      <EquipInfo caption="Weapon" title="Sidearm">
        <p>Semi-automatic.</p>
      </EquipInfo>,
    )
    const region = screen.getByRole('region', { name: 'Sidearm' })
    expect(within(region).getByText('Weapon')).toHaveClass('mgs-equip-info__caption')
    expect(within(region).getByRole('heading')).toHaveTextContent('《Sidearm》')
    expect(within(region).getByText('Semi-automatic.')).toBeInTheDocument()
  })

  it('PauseOverlay renders only while open and shows the location', () => {
    const { rerender } = render(<PauseOverlay open={false} location="Dock" />)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    rerender(<PauseOverlay open location="Dock" fullscreen />)
    const overlay = screen.getByRole('status')
    expect(overlay).toHaveTextContent('Pause')
    expect(overlay).toHaveTextContent('- Dock -')
    expect(overlay).toHaveClass('mgs-pause--fullscreen')
  })
})

describe('OptionMenu', () => {
  function Menu({ onCaption = () => {}, onExit = () => {} }: { onCaption?: (v: string) => void; onExit?: () => void }) {
    return (
      <OptionMenu title="Option">
        <OptionRow label="Caption" options={['On', 'Off']} onValueChange={onCaption} />
        <OptionRow label="Sound" options={['Stereo', 'Monaural']} defaultValue="Monaural" />
        <OptionRow label="Locked" options={['A', 'B']} disabled />
        <OptionAction boxed onClick={onExit}>
          Exit
        </OptionAction>
      </OptionMenu>
    )
  }

  it('exposes each row as a labelled radio group inside a titled group', () => {
    render(<Menu />)
    const menu = screen.getByRole('group', { name: 'Option' })
    const caption = within(menu).getByRole('radiogroup', { name: 'Caption' })
    expect(within(caption).getByRole('radio', { name: 'On' })).toBeChecked()
    expect(within(caption).getByRole('radio', { name: 'Off' })).not.toBeChecked()
    expect(
      within(screen.getByRole('radiogroup', { name: 'Sound' })).getByRole('radio', { name: 'Monaural' }),
    ).toBeChecked()
    expect(screen.getByRole('radiogroup', { name: 'Sound' })).toHaveClass('is-right')
  })

  it('changes the value with Left / Right and wraps around', async () => {
    const user = userEvent.setup()
    const onCaption = vi.fn()
    render(<Menu onCaption={onCaption} />)
    await user.tab()
    expect(screen.getByRole('radio', { name: 'On' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(onCaption).toHaveBeenLastCalledWith('Off')
    expect(screen.getByRole('radio', { name: 'Off' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Off' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(onCaption).toHaveBeenLastCalledWith('On')
  })

  it('moves between rows with Up / Down, skipping disabled rows, and activates actions', async () => {
    const user = userEvent.setup()
    const onExit = vi.fn()
    render(<Menu onExit={onExit} />)
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: 'Monaural' })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: 'Exit' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onExit).toHaveBeenCalledTimes(1)
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: 'On' })).toHaveFocus()
    await user.keyboard('{ArrowUp}')
    expect(screen.getByRole('button', { name: 'Exit' })).toHaveFocus()
  })

  it('ignores clicks and keys on a disabled row', async () => {
    const user = userEvent.setup()
    render(<Menu />)
    const locked = screen.getByRole('radiogroup', { name: 'Locked' })
    expect(locked).toHaveAttribute('aria-disabled', 'true')
    await user.click(within(locked).getByRole('radio', { name: 'B' }))
    expect(within(locked).getByRole('radio', { name: 'A' })).toBeChecked()
    within(locked)
      .getAllByRole('radio')
      .forEach((r) => expect(r).toHaveAttribute('tabindex', '-1'))
  })

  it('supports controlled values with object options', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <OptionRow
        label="Radar"
        value="t1"
        onValueChange={onValueChange}
        options={[
          { value: 't1', label: 'Type 1' },
          { value: 't2', label: 'Type 2' },
          { value: 'off', label: 'Off' },
        ]}
      />,
    )
    await user.click(screen.getByRole('radio', { name: 'Off' }))
    expect(onValueChange).toHaveBeenCalledWith('off')
    // still controlled by the parent
    expect(screen.getByRole('radio', { name: 'Type 1' })).toBeChecked()
  })
})

describe('Survival viewer', () => {
  const rows = [
    { id: 'camo', label: 'Camouflage', description: 'Choose a uniform.' },
    { id: 'food', label: 'Food', description: 'Eat.' },
    { id: 'map', label: 'Map', disabled: true },
  ]

  it('SurvivalMenu moves the highlight with arrows and describes the active row', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<SurvivalMenu items={rows} onValueChange={onValueChange} />)
    const menu = screen.getByRole('menu', { name: 'Survival viewer' })
    const items = within(menu).getAllByRole('menuitem')
    expect(items[0]).toHaveAttribute('tabindex', '0')
    expect(items[0]).toHaveAccessibleDescription('Choose a uniform.')
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(onValueChange).toHaveBeenLastCalledWith('food')
    expect(items[1]).toHaveFocus()
    expect(items[1]).toHaveClass('is-active')
    expect(screen.getByText('Eat.')).toBeInTheDocument()
    await user.keyboard('{End}')
    expect(items[2]).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(items[0]).toHaveFocus()
  })

  it('SurvivalMenu activates rows with Enter or click but not disabled ones', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<SurvivalMenu items={rows} onSelect={onSelect} />)
    await user.tab()
    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'camo' }))
    await user.click(screen.getByRole('menuitem', { name: 'Map' }))
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('menuitem', { name: 'Map' })).toHaveAttribute('aria-disabled', 'true')
  })

  const camos = [
    { id: 'olive', name: 'Olive drab', value: -5, swatch: CAMO_PATTERNS.oliveDrab, description: 'Plain.' },
    { id: 'leaf', name: 'Leaf', value: 0, isNew: true },
    { id: 'wood', name: 'Woodland', value: 20, swatch: <svg data-testid="art" />, description: 'Dark blotches.' },
  ]

  it('formats signed bonuses', () => {
    expect(formatCamoValue(20)).toBe('+20')
    expect(formatCamoValue(-5)).toBe('-05')
    expect(formatCamoValue(0)).toBe('00')
  })

  it('CamoList is a listbox with roving focus, an equipped mark and a description panel', async () => {
    const user = userEvent.setup()
    const onEquip = vi.fn()
    const onValueChange = vi.fn()
    render(<CamoList items={camos} equipped="leaf" onEquip={onEquip} onValueChange={onValueChange} />)
    const options = screen.getAllByRole('option')
    expect(options[0]).toHaveAttribute('aria-selected', 'true')
    expect(options[0]).toHaveTextContent('-05')
    expect(options[1]).toHaveAccessibleName(/Leaf \(new\).*equipped/)
    expect(screen.getByTestId('art')).toBeInTheDocument()
    expect(screen.getByText('Plain.')).toBeInTheDocument()
    await user.tab()
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(onValueChange).toHaveBeenLastCalledWith('wood')
    expect(options[2]).toHaveFocus()
    expect(screen.getByText('Dark blotches.')).toBeInTheDocument()
    await user.keyboard('{Enter}')
    expect(onEquip).toHaveBeenCalledWith(expect.objectContaining({ id: 'wood' }))
    await user.dblClick(options[0])
    expect(onEquip).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'olive' }))
  })

  it('CamoIndex announces the percentage and flags negative values', () => {
    const { rerender, container } = render(
      <CamoIndex value={84.6} uniform="Woodland" face="Stripe" swatch="rgb(10, 20, 30)" />,
    )
    expect(screen.getByRole('group', { name: 'Camouflage index: 85%' })).toBeInTheDocument()
    expect(container.firstChild).not.toHaveClass('is-negative')
    expect(container.querySelector('.mgs-camo-index__swatch')).toHaveStyle({ background: 'rgb(10, 20, 30)' })
    rerender(<CamoIndex value={-10} swatch={<svg data-testid="sw" />} />)
    expect(container.firstChild).toHaveClass('is-negative')
    expect(container.querySelector('.mgs-camo-index__number')).toHaveTextContent('-10')
    expect(container.querySelector('.mgs-camo-index__arrow')).toBeInTheDocument()
    expect(screen.getByTestId('sw')).toBeInTheDocument()
    expect(container.querySelector('.mgs-camo-index__names')).not.toBeInTheDocument()
  })

  it('ships six original camo patterns as CSS backgrounds', () => {
    expect(Object.keys(CAMO_PATTERNS)).toHaveLength(6)
    Object.values(CAMO_PATTERNS).forEach((v) => expect(v).toMatch(/gradient\(/))
  })

  it('CureStatus lists conditions and exposes treatment as a clamped meter', () => {
    const { rerender, container } = render(
      <CureStatus injury="Cut" conditions={['Bleeding.', 'No bandage.']} cure={25.4} />,
    )
    const region = screen.getByRole('region', { name: 'Cut' })
    expect(within(region).getAllByRole('listitem')).toHaveLength(2)
    const meter = within(region).getByRole('meter', { name: 'Cure' })
    expect(meter).toHaveAttribute('aria-valuenow', '25')
    expect(meter).toHaveAttribute('aria-valuetext', '25%')
    rerender(<CureStatus injury="Cut" cure={180} />)
    expect(screen.getByRole('meter', { name: 'Cure' })).toHaveAttribute('aria-valuenow', '100')
    expect(container.firstChild).toHaveClass('is-cured')
  })
})

describe('SaveList', () => {
  it('selects on click, confirms on double-click and supports a controlled value', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    const onValueChange = vi.fn()
    render(
      <SaveList
        value="a"
        onValueChange={onValueChange}
        onConfirm={onConfirm}
        saves={[
          { id: 'a', slot: 1, location: 'Dock', playTime: '01:00:00', difficulty: 'Hard' },
          { id: 'b', slot: 2, location: 'Roof' },
        ]}
      />,
    )
    const options = screen.getAllByRole('option')
    await user.click(options[1])
    expect(onValueChange).toHaveBeenCalledWith('b')
    expect(options[0]).toHaveAttribute('aria-selected', 'true')
    await user.dblClick(options[1])
    expect(onConfirm).toHaveBeenCalledWith(expect.objectContaining({ id: 'b' }))
    expect(screen.getByText('Hard')).toBeInTheDocument()
  })
})
