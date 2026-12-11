import * as React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '../index'

function Items({ lockedDisabled = true }: { lockedDisabled?: boolean }) {
  return (
    <>
      <AccordionItem value="intel">
        <AccordionTrigger>Intel</AccordionTrigger>
        <AccordionContent>Guard rotations</AccordionContent>
      </AccordionItem>
      <AccordionItem value="gear">
        <AccordionTrigger>Gear</AccordionTrigger>
        <AccordionContent>Thermal goggles</AccordionContent>
      </AccordionItem>
      <AccordionItem value="locked" disabled={lockedDisabled}>
        <AccordionTrigger>Locked</AccordionTrigger>
        <AccordionContent>Classified</AccordionContent>
      </AccordionItem>
      <AccordionItem value="exit">
        <AccordionTrigger>Exit</AccordionTrigger>
        <AccordionContent>Helipad B</AccordionContent>
      </AccordionItem>
    </>
  )
}
const trig = (name: string) => screen.getByRole('button', { name })

describe('Accordion (single)', () => {
  it('renders heading-wrapped collapsed triggers', () => {
    render(
      <Accordion>
        <Items />
      </Accordion>,
    )
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(4)
    expect(trig('Intel')).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('region')).toBeNull()
  })

  it('opens the default item as a labelled region', () => {
    render(
      <Accordion defaultValue="gear">
        <Items />
      </Accordion>,
    )
    const region = screen.getByRole('region', { name: 'Gear' })
    expect(region).toHaveTextContent('Thermal goggles')
    expect(trig('Gear')).toHaveAttribute('aria-expanded', 'true')
    expect(trig('Gear')).toHaveAttribute('aria-controls', region.id)
  })

  it('opens one item at a time and reports the value', async () => {
    const onValueChange = vi.fn()
    render(
      <Accordion defaultValue="intel" onValueChange={onValueChange}>
        <Items />
      </Accordion>,
    )
    await userEvent.click(trig('Gear'))
    expect(onValueChange).toHaveBeenLastCalledWith('gear')
    expect(screen.getAllByRole('region')).toHaveLength(1)
    expect(screen.getByRole('region')).toHaveTextContent('Thermal goggles')
  })

  it('collapses the open item by default, reporting an empty value', async () => {
    const onValueChange = vi.fn()
    render(
      <Accordion defaultValue="intel" onValueChange={onValueChange}>
        <Items />
      </Accordion>,
    )
    await userEvent.click(trig('Intel'))
    expect(onValueChange).toHaveBeenLastCalledWith('')
    expect(screen.queryByRole('region')).toBeNull()
  })

  it('keeps one item open with collapsible={false}', async () => {
    render(
      <Accordion defaultValue="intel" collapsible={false}>
        <Items />
      </Accordion>,
    )
    await userEvent.click(trig('Intel'))
    expect(screen.getByRole('region')).toHaveTextContent('Guard rotations')
  })

  it('toggles with Enter and Space', async () => {
    render(
      <Accordion>
        <Items />
      </Accordion>,
    )
    trig('Intel').focus()
    await userEvent.keyboard('{Enter}')
    expect(screen.getByRole('region')).toHaveTextContent('Guard rotations')
    await userEvent.keyboard(' ')
    expect(screen.queryByRole('region')).toBeNull()
  })

  it('moves between headers with ↑/↓/Home/End, skipping disabled ones, without toggling', async () => {
    render(
      <Accordion>
        <Items />
      </Accordion>,
    )
    trig('Intel').focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(trig('Gear')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(trig('Exit')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(trig('Intel')).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}')
    expect(trig('Exit')).toHaveFocus()
    await userEvent.keyboard('{Home}')
    expect(trig('Intel')).toHaveFocus()
    await userEvent.keyboard('{End}')
    expect(trig('Exit')).toHaveFocus()
    expect(screen.queryByRole('region')).toBeNull()
  })

  it('does not hijack arrow keys pressed inside the content', async () => {
    render(
      <Accordion defaultValue="a">
        <AccordionItem value="a">
          <AccordionTrigger>A</AccordionTrigger>
          <AccordionContent>
            <input aria-label="Notes" />
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionTrigger>B</AccordionTrigger>
          <AccordionContent>b</AccordionContent>
        </AccordionItem>
      </Accordion>,
    )
    const input = screen.getByRole('textbox', { name: 'Notes' })
    input.focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(input).toHaveFocus()
  })

  it('never opens a disabled item', async () => {
    const onValueChange = vi.fn()
    render(
      <Accordion onValueChange={onValueChange}>
        <Items />
      </Accordion>,
    )
    expect(trig('Locked')).toBeDisabled()
    await userEvent.click(trig('Locked'))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('is fully controlled', async () => {
    const onValueChange = vi.fn()
    const { rerender } = render(
      <Accordion value="intel" onValueChange={onValueChange}>
        <Items />
      </Accordion>,
    )
    await userEvent.click(trig('Gear'))
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('gear')
    expect(screen.getByRole('region')).toHaveTextContent('Guard rotations')
    rerender(
      <Accordion value="gear" onValueChange={onValueChange}>
        <Items />
      </Accordion>,
    )
    expect(screen.getByRole('region')).toHaveTextContent('Thermal goggles')
    rerender(
      <Accordion value="" onValueChange={onValueChange}>
        <Items />
      </Accordion>,
    )
    expect(screen.queryByRole('region')).toBeNull()
  })

  it('lets a trigger onClick cancel the toggle', async () => {
    render(
      <Accordion>
        <AccordionItem value="a">
          <AccordionTrigger onClick={(e) => e.preventDefault()}>A</AccordionTrigger>
          <AccordionContent>a</AccordionContent>
        </AccordionItem>
      </Accordion>,
    )
    await userEvent.click(trig('A'))
    expect(screen.queryByRole('region')).toBeNull()
  })
})

describe('Accordion (multiple)', () => {
  it('opens several items and reports the array', async () => {
    const onValueChange = vi.fn()
    render(
      <Accordion type="multiple" defaultValue={['intel']} onValueChange={onValueChange}>
        <Items />
      </Accordion>,
    )
    await userEvent.click(trig('Exit'))
    expect(onValueChange).toHaveBeenLastCalledWith(['intel', 'exit'])
    expect(screen.getAllByRole('region')).toHaveLength(2)
    await userEvent.click(trig('Intel'))
    expect(onValueChange).toHaveBeenLastCalledWith(['exit'])
    expect(screen.getAllByRole('region')).toHaveLength(1)
  })

  it('is fully controlled', async () => {
    const onValueChange = vi.fn()
    render(
      <Accordion type="multiple" value={['intel', 'gear']} onValueChange={onValueChange}>
        <Items />
      </Accordion>,
    )
    await userEvent.click(trig('Gear'))
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(['intel'])
    expect(screen.getAllByRole('region')).toHaveLength(2)
  })
})

describe('Accordion structure errors', () => {
  it('throws when parts are used outside their parents', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<AccordionItem value="x" />)).toThrow(/inside <Accordion>/)
    expect(() =>
      render(
        <Accordion>
          <AccordionContent>x</AccordionContent>
        </Accordion>,
      ),
    ).toThrow(/inside <AccordionItem>/)
    spy.mockRestore()
  })
})

describe('Collapsible', () => {
  function Fixture(props: Partial<React.ComponentProps<typeof Collapsible>>) {
    return (
      <Collapsible {...props}>
        <CollapsibleTrigger>Transmission log</CollapsibleTrigger>
        <CollapsibleContent>02:40 insertion</CollapsibleContent>
      </Collapsible>
    )
  }
  const trigger = () => screen.getByRole('button', { name: 'Transmission log' })

  it('is closed by default and toggles on click', async () => {
    const onOpenChange = vi.fn()
    render(<Fixture onOpenChange={onOpenChange} />)
    expect(trigger()).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('02:40 insertion')).toBeNull()
    await userEvent.click(trigger())
    expect(trigger()).toHaveAttribute('aria-expanded', 'true')
    const content = screen.getByText('02:40 insertion')
    expect(trigger()).toHaveAttribute('aria-controls', content.id)
    await userEvent.click(trigger())
    expect(screen.queryByText('02:40 insertion')).toBeNull()
    expect(onOpenChange.mock.calls.map((c) => c[0])).toEqual([true, false])
  })

  it('toggles with the keyboard', async () => {
    render(<Fixture />)
    trigger().focus()
    await userEvent.keyboard('{Enter}')
    expect(screen.getByText('02:40 insertion')).toBeInTheDocument()
    await userEvent.keyboard(' ')
    expect(screen.queryByText('02:40 insertion')).toBeNull()
  })

  it('supports defaultOpen and controlled mode', async () => {
    const onOpenChange = vi.fn()
    const { rerender } = render(<Fixture defaultOpen />)
    expect(screen.getByText('02:40 insertion')).toBeInTheDocument()
    rerender(<Fixture key="c" open={false} onOpenChange={onOpenChange} />)
    await userEvent.click(trigger())
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true)
    expect(screen.queryByText('02:40 insertion')).toBeNull()
  })

  it('cannot be toggled when disabled or when onClick prevents default', async () => {
    const onOpenChange = vi.fn()
    const { unmount } = render(<Fixture disabled onOpenChange={onOpenChange} />)
    expect(trigger()).toBeDisabled()
    await userEvent.click(trigger())
    unmount()
    render(
      <Collapsible onOpenChange={onOpenChange}>
        <CollapsibleTrigger onClick={(e) => e.preventDefault()}>T</CollapsibleTrigger>
        <CollapsibleContent>c</CollapsibleContent>
      </Collapsible>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'T' }))
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('throws when parts are used outside the root', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<CollapsibleTrigger>x</CollapsibleTrigger>)).toThrow(/inside <Collapsible>/)
    spy.mockRestore()
  })
})
