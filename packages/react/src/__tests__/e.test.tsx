import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { BriefingFile, ChoiceList, GameOver, MissionLog, SaveScreen, StatusPill } from '../index'

describe('ChoiceList', () => {
  const options = [
    { id: 'save', label: 'Save' },
    { id: 'skip', label: 'Do not save' },
    { id: 'locked', label: 'Locked', disabled: true },
  ]

  it('exposes a menu whose first enabled item is the tab stop', () => {
    render(<ChoiceList aria-label="Prompt" options={options} />)
    const menu = screen.getByRole('menu', { name: 'Prompt' })
    expect(menu).toHaveAttribute('aria-orientation', 'vertical')
    const items = within(menu).getAllByRole('menuitem')
    expect(items.map((i) => i.tabIndex)).toEqual([0, -1, -1])
    expect(items[2]).toBeDisabled()
  })

  it('moves the highlight with arrow keys, skipping disabled items, and selects with Enter', async () => {
    const onValueChange = vi.fn()
    const onSelect = vi.fn()
    const user = userEvent.setup()
    render(<ChoiceList aria-label="Prompt" options={options} onValueChange={onValueChange} onSelect={onSelect} />)
    const [save, skip] = screen.getAllByRole('menuitem')
    save.focus()
    await user.keyboard('{ArrowDown}')
    expect(skip).toHaveFocus()
    expect(onValueChange).toHaveBeenLastCalledWith('skip')
    await user.keyboard('{ArrowDown}') // wraps past the disabled item
    expect(save).toHaveFocus()
    await user.keyboard('{End}')
    expect(skip).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith('skip')
  })

  it('respects a controlled value and horizontal keys', async () => {
    const onValueChange = vi.fn()
    const user = userEvent.setup()
    render(
      <ChoiceList
        aria-label="P"
        orientation="horizontal"
        value="skip"
        options={options}
        onValueChange={onValueChange}
      />,
    )
    expect(screen.getByRole('menu')).toHaveAttribute('aria-orientation', 'horizontal')
    const [save, skip] = screen.getAllByRole('menuitem')
    expect(skip.tabIndex).toBe(0)
    skip.focus()
    await user.keyboard('{ArrowDown}') // not this axis
    expect(onValueChange).not.toHaveBeenCalledWith('save')
    await user.keyboard('{ArrowLeft}')
    expect(onValueChange).toHaveBeenLastCalledWith('save')
    expect(save.tabIndex).toBe(-1) // still controlled
  })
})

describe('GameOver', () => {
  it('labels the screen with its headline and offers Continue / Exit by default', async () => {
    const onSelect = vi.fn()
    const user = userEvent.setup()
    render(
      <GameOver subtitle="Spotted" onSelect={onSelect}>
        <p>Results</p>
      </GameOver>,
    )
    const group = screen.getByRole('group', { name: 'Game over' })
    expect(within(group).getByRole('heading', { name: 'Game over' })).toBeInTheDocument()
    expect(within(group).getByText('Spotted')).toBeInTheDocument()
    expect(within(group).getByText('Results')).toBeInTheDocument()
    const [cont, exit] = within(group).getAllByRole('menuitem')
    expect(cont).toHaveTextContent('Continue')
    cont.focus()
    await user.keyboard('{ArrowRight}')
    expect(exit).toHaveFocus()
    await user.keyboard('{ArrowUp}') // both axes work on this screen
    expect(cont).toHaveFocus()
    await user.click(exit)
    expect(onSelect).toHaveBeenCalledWith('exit')
  })

  it('accepts a custom headline and options', () => {
    render(<GameOver title="Mission failed" options={[{ id: 'retry', label: 'Retry' }]} />)
    expect(screen.getByRole('group', { name: 'Mission failed' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Retry' })).toBeInTheDocument()
  })
})

describe('SaveScreen', () => {
  const storages = [
    { id: 's1', label: 'Storage 1' },
    { id: 's2', label: 'Storage 2' },
  ]

  it('renders the storage choice as a labelled radio group', async () => {
    const onStorageChange = vi.fn()
    const user = userEvent.setup()
    render(
      <SaveScreen storages={storages} onStorageChange={onStorageChange}>
        New file
      </SaveScreen>,
    )
    expect(screen.getByRole('group', { name: 'Save data' })).toBeInTheDocument()
    const radios = within(screen.getByRole('radiogroup', { name: 'Select storage' })).getAllByRole('radio')
    expect(radios[0]).toBeChecked()
    radios[0].focus()
    await user.keyboard('{ArrowRight}')
    expect(onStorageChange).toHaveBeenCalledWith('s2')
    expect(radios[1]).toBeChecked()
    expect(radios[1]).toHaveFocus()
    expect(screen.getByText('New file')).toBeInTheDocument()
  })

  it('announces the status and hides the storage choice when there is none', () => {
    render(<SaveScreen status="Saving..." busy />)
    expect(screen.getByRole('status')).toHaveTextContent('Saving...')
    expect(screen.queryByRole('radiogroup')).toBeNull()
  })

  it('StatusPill is a polite status region', () => {
    render(<StatusPill>Done</StatusPill>)
    expect(screen.getByRole('status')).toHaveTextContent('Done')
  })
})

describe('BriefingFile', () => {
  const sections = [
    { id: 'mission', label: 'mission description' },
    { id: 'details', label: 'detailed information', topics: [{ id: 'relay', label: 'the relay station' }] },
    { id: 'locked', label: 'sealed', disabled: true },
  ]

  it('switches sections like vertical tabs and lists the open section topics', async () => {
    const onValueChange = vi.fn()
    const onSelect = vi.fn()
    const user = userEvent.setup()
    render(<BriefingFile sections={sections} onValueChange={onValueChange} onSelect={onSelect} />)
    const tabs = screen.getAllByRole('tab')
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical')
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
    expect(screen.queryByRole('button', { name: 'the relay station' })).toBeNull()
    tabs[0].focus()
    await user.keyboard('{ArrowDown}')
    expect(onValueChange).toHaveBeenCalledWith('details')
    expect(tabs[1]).toHaveFocus()
    const panel = screen.getByRole('tabpanel')
    expect(panel).toHaveAttribute('aria-labelledby', tabs[1].id)
    await user.click(within(panel).getByRole('button', { name: 'the relay station' }))
    expect(onSelect).toHaveBeenCalledWith('details', 'relay')
    await user.keyboard('{ArrowDown}') // focus left the tablist: nothing changes
    tabs[1].focus()
    await user.keyboard('{ArrowDown}') // skips the disabled section and wraps
    expect(onValueChange).toHaveBeenLastCalledWith('mission')
  })

  it('reports a section without topics on click and shows an exit only when asked', async () => {
    const onSelect = vi.fn()
    const onExit = vi.fn()
    const user = userEvent.setup()
    const { rerender } = render(<BriefingFile sections={sections} onSelect={onSelect} />)
    expect(screen.queryByRole('button', { name: 'Exit' })).toBeNull()
    await user.click(screen.getByRole('tab', { name: 'mission description' }))
    expect(onSelect).toHaveBeenCalledWith('mission')
    rerender(<BriefingFile sections={sections} onExit={onExit} />)
    await user.click(screen.getByRole('button', { name: 'Exit' }))
    expect(onExit).toHaveBeenCalledTimes(1)
  })
})

describe('MissionLog', () => {
  const pages = [<p key="1">First page</p>, <p key="2">Second page</p>]

  it('shows one page at a time with a count and disabled ends', async () => {
    const onPageChange = vi.fn()
    const user = userEvent.setup()
    render(<MissionLog pages={pages} onPageChange={onPageChange} />)
    expect(screen.getByRole('group', { name: 'Mission log' })).toBeInTheDocument()
    expect(screen.getByText('First page')).toBeInTheDocument()
    expect(screen.getByLabelText('Page 1 of 2')).toBeInTheDocument()
    const prev = screen.getByRole('button', { name: 'Previous page' })
    const next = screen.getByRole('button', { name: 'Next page' })
    expect(prev).toBeDisabled()
    await user.click(next)
    expect(onPageChange).toHaveBeenCalledWith(1)
    expect(screen.getByText('Second page')).toBeInTheDocument()
    expect(next).toBeDisabled()
    expect(screen.getByLabelText('Page 2 of 2')).toBeInTheDocument()
  })

  it('turns pages from the keyboard and exits', async () => {
    const onExit = vi.fn()
    const user = userEvent.setup()
    render(<MissionLog pages={pages} onExit={onExit} />)
    screen.getByRole('region', { name: 'Mission log' }).focus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByText('Second page')).toBeInTheDocument()
    await user.keyboard('{ArrowRight}') // already on the last page
    expect(screen.getByText('Second page')).toBeInTheDocument()
    await user.keyboard('{PageUp}')
    expect(screen.getByText('First page')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Exit' }))
    expect(onExit).toHaveBeenCalledTimes(1)
  })

  it('clamps a controlled page that is out of range', () => {
    render(<MissionLog pages={pages} page={9} />)
    expect(screen.getByText('Second page')).toBeInTheDocument()
  })
})
