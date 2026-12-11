import * as React from 'react'
import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Calendar, DatePicker, isSameDay, startOfDay } from '../index'

const full = (d: Date) => new Intl.DateTimeFormat('en-US', { dateStyle: 'full' }).format(d)
const D = (y: number, m: number, d: number) => new Date(y, m - 1, d)
const day = (d: Date) => screen.getByRole('button', { name: full(d) })
const focusedLabel = () => document.activeElement?.getAttribute('aria-label')
const month = () => screen.getByRole('grid').getAttribute('aria-labelledby')!
const monthLabel = () => document.getElementById(month())!.textContent

describe('date helpers', () => {
  it('startOfDay strips the time', () => {
    const d = startOfDay(new Date(2026, 2, 10, 23, 59, 59))
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()]).toEqual([2026, 2, 10, 0, 0])
  })

  it('isSameDay compares calendar days and tolerates empty values', () => {
    expect(isSameDay(new Date(2026, 2, 10, 1), new Date(2026, 2, 10, 23))).toBe(true)
    expect(isSameDay(D(2026, 3, 10), D(2026, 3, 11))).toBe(false)
    expect(isSameDay(D(2026, 3, 10), D(2025, 3, 10))).toBe(false)
    expect(isSameDay(null, D(2026, 3, 10))).toBe(false)
    expect(isSameDay(D(2026, 3, 10), undefined)).toBe(false)
  })
})

describe('Calendar: rendering', () => {
  it('renders a labelled 6-week grid for the default month', () => {
    render(<Calendar defaultMonth={D(2026, 3, 10)} />)
    expect(screen.getByRole('grid', { name: 'March 2026' })).toBeInTheDocument()
    expect(screen.getAllByRole('gridcell')).toHaveLength(42)
    expect(screen.getAllByRole('columnheader')).toHaveLength(7)
  })

  it('starts weeks on Monday by default and on Sunday on request', () => {
    const { unmount } = render(<Calendar defaultMonth={D(2026, 3, 10)} />)
    expect(screen.getAllByRole('columnheader').map((h) => h.getAttribute('abbr'))).toEqual([
      'Mon',
      'Tue',
      'Wed',
      'Thu',
      'Fri',
      'Sat',
      'Sun',
    ])
    // March 1st 2026 is a Sunday: with Monday weeks the grid starts on Feb 23.
    expect(within(screen.getAllByRole('gridcell')[0]).getByRole('button')).toHaveAccessibleName(full(D(2026, 2, 23)))
    unmount()
    render(<Calendar defaultMonth={D(2026, 3, 10)} weekStartsOn={0} />)
    expect(screen.getAllByRole('columnheader')[0]).toHaveAttribute('abbr', 'Sun')
    expect(within(screen.getAllByRole('gridcell')[0]).getByRole('button')).toHaveAccessibleName(full(D(2026, 3, 1)))
  })

  it('localizes month and weekday names', () => {
    render(<Calendar defaultMonth={D(2026, 3, 10)} locale="fr-FR" />)
    expect(monthLabel()).toBe('mars 2026')
    expect(screen.getAllByRole('columnheader')[0]).toHaveAttribute('abbr', 'lun.')
  })

  it('marks the selected day and exposes a single tab stop', () => {
    render(<Calendar defaultSelected={D(2026, 3, 10)} />)
    expect(day(D(2026, 3, 10)).closest('[role="gridcell"]')).toHaveAttribute('aria-selected', 'true')
    expect(screen.getAllByRole('gridcell', { selected: true })).toHaveLength(1)
    const stops = within(screen.getByRole('grid'))
      .getAllByRole('button')
      .filter((b) => b.tabIndex === 0)
    expect(stops).toEqual([day(D(2026, 3, 10))])
  })

  it('marks today with aria-current', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 2, 17, 9))
    try {
      render(<Calendar />)
      expect(monthLabel()).toBe('March 2026')
      expect(day(D(2026, 3, 17))).toHaveAttribute('aria-current', 'date')
      expect(day(D(2026, 3, 18))).not.toHaveAttribute('aria-current')
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('Calendar: selecting', () => {
  it('selects on click and reports the date', async () => {
    const onSelect = vi.fn()
    render(<Calendar defaultMonth={D(2026, 3, 10)} onSelect={onSelect} />)
    await userEvent.click(day(D(2026, 3, 21)))
    expect(onSelect).toHaveBeenCalledOnce()
    expect(isSameDay(onSelect.mock.calls[0][0], D(2026, 3, 21))).toBe(true)
    expect(day(D(2026, 3, 21)).closest('[role="gridcell"]')).toHaveAttribute('aria-selected', 'true')
  })

  it('follows a click on a day outside the month', async () => {
    render(<Calendar defaultMonth={D(2026, 3, 10)} />)
    await userEvent.click(day(D(2026, 2, 25)))
    expect(monthLabel()).toBe('February 2026')
    expect(day(D(2026, 2, 25)).closest('[role="gridcell"]')).toHaveAttribute('aria-selected', 'true')
    // Focus follows the picked day into the new month layout.
    expect(focusedLabel()).toBe(full(D(2026, 2, 25)))
  })

  it('does not steal focus from the month buttons after a same-month pick', async () => {
    render(<Calendar defaultMonth={D(2026, 3, 10)} />)
    await userEvent.click(day(D(2026, 3, 12)))
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }))
    expect(screen.getByRole('button', { name: 'Next month' })).toHaveFocus()
  })

  it('selects the focused day with Enter and Space', async () => {
    const onSelect = vi.fn()
    render(<Calendar defaultMonth={D(2026, 3, 10)} onSelect={onSelect} />)
    day(D(2026, 3, 10)).focus()
    await userEvent.keyboard('{ArrowRight}{Enter}')
    expect(isSameDay(onSelect.mock.calls[0][0], D(2026, 3, 11))).toBe(true)
    await userEvent.keyboard('{ArrowDown} ')
    expect(isSameDay(onSelect.mock.calls[1][0], D(2026, 3, 18))).toBe(true)
  })

  it('is fully controlled', async () => {
    const onSelect = vi.fn()
    const { rerender } = render(<Calendar selected={D(2026, 3, 10)} onSelect={onSelect} />)
    await userEvent.click(day(D(2026, 3, 12)))
    expect(onSelect).toHaveBeenCalledOnce()
    expect(day(D(2026, 3, 10)).closest('[role="gridcell"]')).toHaveAttribute('aria-selected', 'true')
    rerender(<Calendar selected={D(2026, 3, 12)} onSelect={onSelect} />)
    expect(day(D(2026, 3, 12)).closest('[role="gridcell"]')).toHaveAttribute('aria-selected', 'true')
    rerender(<Calendar selected={null} onSelect={onSelect} />)
    expect(screen.queryAllByRole('gridcell', { selected: true })).toHaveLength(0)
  })
})

describe('Calendar: keyboard', () => {
  function setup(props: Partial<React.ComponentProps<typeof Calendar>> = {}) {
    render(<Calendar defaultMonth={D(2026, 3, 11)} {...props} />)
    day(D(2026, 3, 11)).focus()
  }

  it.each([
    ['{ArrowLeft}', D(2026, 3, 10)],
    ['{ArrowRight}', D(2026, 3, 12)],
    ['{ArrowUp}', D(2026, 3, 4)],
    ['{ArrowDown}', D(2026, 3, 18)],
    ['{Home}', D(2026, 3, 9)],
    ['{End}', D(2026, 3, 15)],
    ['{PageUp}', D(2026, 2, 11)],
    ['{PageDown}', D(2026, 4, 11)],
    ['{Shift>}{PageUp}{/Shift}', D(2025, 3, 11)],
    ['{Shift>}{PageDown}{/Shift}', D(2027, 3, 11)],
  ])('%s moves focus to the expected day', async (keys, expected) => {
    setup()
    await userEvent.keyboard(keys)
    expect(focusedLabel()).toBe(full(expected))
  })

  it('uses the week start for Home and End', async () => {
    setup({ weekStartsOn: 0 })
    await userEvent.keyboard('{Home}')
    expect(focusedLabel()).toBe(full(D(2026, 3, 8)))
    await userEvent.keyboard('{End}')
    expect(focusedLabel()).toBe(full(D(2026, 3, 14)))
  })

  it('crosses month boundaries and updates the label', async () => {
    render(<Calendar defaultMonth={D(2026, 3, 31)} />)
    day(D(2026, 3, 31)).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(focusedLabel()).toBe(full(D(2026, 4, 1)))
    expect(monthLabel()).toBe('April 2026')
    await userEvent.keyboard('{ArrowUp}')
    expect(focusedLabel()).toBe(full(D(2026, 3, 25)))
    expect(monthLabel()).toBe('March 2026')
  })

  it('clamps the day when the target month is shorter', async () => {
    render(<Calendar defaultMonth={D(2026, 1, 31)} />)
    day(D(2026, 1, 31)).focus()
    await userEvent.keyboard('{PageDown}')
    expect(focusedLabel()).toBe(full(D(2026, 2, 28)))
  })

  it('does not select while navigating', async () => {
    const onSelect = vi.fn()
    setup({ onSelect })
    await userEvent.keyboard('{ArrowRight}{PageDown}{Home}')
    expect(onSelect).not.toHaveBeenCalled()
  })
})

describe('Calendar: month buttons and bounds', () => {
  it('changes month with the header buttons', async () => {
    render(<Calendar defaultMonth={D(2026, 3, 10)} />)
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }))
    expect(monthLabel()).toBe('April 2026')
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }))
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }))
    expect(monthLabel()).toBe('February 2026')
  })

  it('marks days outside min/max as disabled and refuses to select them', async () => {
    const onSelect = vi.fn()
    render(<Calendar defaultMonth={D(2026, 3, 10)} min={D(2026, 3, 5)} max={D(2026, 3, 20)} onSelect={onSelect} />)
    expect(day(D(2026, 3, 4))).toHaveAttribute('aria-disabled', 'true')
    expect(day(D(2026, 3, 5))).not.toHaveAttribute('aria-disabled')
    expect(day(D(2026, 3, 20))).not.toHaveAttribute('aria-disabled')
    expect(day(D(2026, 3, 21))).toHaveAttribute('aria-disabled', 'true')
    await userEvent.click(day(D(2026, 3, 4)))
    await userEvent.click(day(D(2026, 3, 21)))
    expect(onSelect).not.toHaveBeenCalled()
    await userEvent.click(day(D(2026, 3, 5)))
    expect(onSelect).toHaveBeenCalledOnce()
  })

  it('stops keyboard navigation at the bounds', async () => {
    render(<Calendar defaultMonth={D(2026, 3, 6)} min={D(2026, 3, 5)} max={D(2026, 3, 20)} />)
    day(D(2026, 3, 6)).focus()
    await userEvent.keyboard('{ArrowUp}')
    expect(focusedLabel()).toBe(full(D(2026, 3, 5)))
    await userEvent.keyboard('{PageDown}')
    expect(focusedLabel()).toBe(full(D(2026, 3, 20)))
    await userEvent.keyboard('{ArrowRight}')
    expect(focusedLabel()).toBe(full(D(2026, 3, 20)))
  })

  it('disables the month buttons at the bounds', () => {
    render(<Calendar defaultMonth={D(2026, 3, 10)} min={D(2026, 3, 5)} max={D(2026, 3, 20)} />)
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled()
  })

  it('keeps the month buttons enabled when neighbouring months are partly allowed', () => {
    render(<Calendar defaultMonth={D(2026, 3, 10)} min={D(2026, 2, 27)} max={D(2026, 4, 2)} />)
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Next month' })).toBeEnabled()
  })

  it('focuses the active day on mount with autoFocus', () => {
    render(<Calendar autoFocus defaultSelected={D(2026, 3, 10)} />)
    expect(focusedLabel()).toBe(full(D(2026, 3, 10)))
  })
})

describe('DatePicker', () => {
  function Fixture(props: Partial<React.ComponentProps<typeof DatePicker>>) {
    return <DatePicker aria-label="Insertion date" {...props} />
  }
  const trigger = () => screen.getByRole('button', { name: 'Insertion date' })

  it('shows the placeholder and is collapsed', () => {
    render(<Fixture placeholder="Pick a day" />)
    expect(trigger()).toHaveTextContent('Pick a day')
    expect(trigger()).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('formats the value on the trigger', () => {
    const { rerender } = render(<Fixture defaultValue={D(2026, 3, 10)} />)
    expect(trigger()).toHaveTextContent('Mar 10, 2026')
    rerender(<Fixture key="iso" defaultValue={D(2026, 3, 10)} formatOptions={{ dateStyle: 'full' }} locale="en-GB" />)
    expect(trigger()).toHaveTextContent(new Intl.DateTimeFormat('en-GB', { dateStyle: 'full' }).format(D(2026, 3, 10)))
  })

  it('opens a calendar dialog focused on the current value', async () => {
    render(<Fixture defaultValue={D(2026, 3, 10)} />)
    await userEvent.click(trigger())
    const dialog = screen.getByRole('dialog', { name: 'Choose date' })
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
    expect(trigger()).toHaveAttribute('aria-controls', dialog.id)
    expect(within(dialog).getByRole('grid', { name: 'March 2026' })).toBeInTheDocument()
    expect(focusedLabel()).toBe(full(D(2026, 3, 10)))
  })

  it('picks a day, closes and returns focus to the trigger', async () => {
    const onValueChange = vi.fn()
    render(<Fixture defaultValue={D(2026, 3, 10)} onValueChange={onValueChange} />)
    await userEvent.click(trigger())
    await userEvent.click(day(D(2026, 3, 24)))
    expect(isSameDay(onValueChange.mock.calls[0][0], D(2026, 3, 24))).toBe(true)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger()).toHaveTextContent('Mar 24, 2026')
    expect(trigger()).toHaveFocus()
  })

  it('picks with the keyboard', async () => {
    const onValueChange = vi.fn()
    render(<Fixture defaultValue={D(2026, 3, 10)} onValueChange={onValueChange} />)
    trigger().focus()
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard('{ArrowDown}{ArrowRight}{Enter}')
    expect(isSameDay(onValueChange.mock.calls[0][0], D(2026, 3, 18))).toBe(true)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('closes with Escape, a second trigger click or an outside press, keeping the value', async () => {
    const onValueChange = vi.fn()
    render(
      <>
        <Fixture defaultValue={D(2026, 3, 10)} onValueChange={onValueChange} />
        <button>Elsewhere</button>
      </>,
    )
    await userEvent.click(trigger())
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(trigger()).toHaveFocus()

    await userEvent.click(trigger())
    await userEvent.click(trigger())
    expect(screen.queryByRole('dialog')).toBeNull()

    await userEvent.click(trigger())
    fireEvent.pointerDown(screen.getByRole('grid'))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Elsewhere' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onValueChange).not.toHaveBeenCalled()
    expect(trigger()).toHaveTextContent('Mar 10, 2026')
  })

  it('is fully controlled', async () => {
    const onValueChange = vi.fn()
    const { rerender } = render(<Fixture value={D(2026, 3, 10)} onValueChange={onValueChange} />)
    await userEvent.click(trigger())
    await userEvent.click(day(D(2026, 3, 12)))
    expect(onValueChange).toHaveBeenCalledOnce()
    expect(trigger()).toHaveTextContent('Mar 10, 2026')
    rerender(<Fixture value={D(2026, 3, 12)} onValueChange={onValueChange} />)
    expect(trigger()).toHaveTextContent('Mar 12, 2026')
    rerender(<Fixture value={null} onValueChange={onValueChange} />)
    expect(trigger()).toHaveTextContent('Select date')
  })

  it('passes bounds and week start to the calendar', async () => {
    render(<Fixture defaultValue={D(2026, 3, 10)} min={D(2026, 3, 5)} max={D(2026, 3, 20)} weekStartsOn={0} />)
    await userEvent.click(trigger())
    expect(day(D(2026, 3, 4))).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getAllByRole('columnheader')[0]).toHaveAttribute('abbr', 'Sun')
  })

  it('cannot be opened when disabled and supports id + label', async () => {
    render(
      <>
        <label htmlFor="date">Extraction</label>
        <DatePicker id="date" disabled />
      </>,
    )
    const btn = screen.getByRole('button', { name: /Extraction|Select date/ })
    expect(btn).toHaveAttribute('id', 'date')
    expect(btn).toBeDisabled()
    await userEvent.click(btn)
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
