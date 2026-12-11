import * as React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Tab, Tabs, TabsContent, TabsList, TabsPanel, TabsTrigger } from '../index'

function Fixture(props: Partial<React.ComponentProps<typeof Tabs>> & { forceMount?: boolean }) {
  const { forceMount, ...rest } = props
  return (
    <Tabs {...rest}>
      <TabsList aria-label="Loadout">
        <Tab value="item">Item</Tab>
        <Tab value="weapon">Weapon</Tab>
        <Tab value="locked" disabled>
          Locked
        </Tab>
        <Tab value="map">Map</Tab>
      </TabsList>
      <TabsPanel value="item" forceMount={forceMount}>
        Rations
      </TabsPanel>
      <TabsPanel value="weapon" forceMount={forceMount}>
        Sidearm
      </TabsPanel>
      <TabsPanel value="map" forceMount={forceMount}>
        Sector grid
      </TabsPanel>
    </Tabs>
  )
}
const tab = (name: string) => screen.getByRole('tab', { name })

describe('Tabs', () => {
  it('exposes a labelled tablist with its orientation', () => {
    render(<Fixture defaultValue="item" />)
    const list = screen.getByRole('tablist', { name: 'Loadout' })
    expect(list).toHaveAttribute('aria-orientation', 'horizontal')
    expect(screen.getAllByRole('tab')).toHaveLength(4)
  })

  it('selects the default tab and renders only its panel', () => {
    render(<Fixture defaultValue="weapon" />)
    expect(tab('Weapon')).toHaveAttribute('aria-selected', 'true')
    expect(tab('Item')).toHaveAttribute('aria-selected', 'false')
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1)
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Sidearm')
  })

  it('links each tab to its panel both ways', () => {
    render(<Fixture defaultValue="item" />)
    const panel = screen.getByRole('tabpanel', { name: 'Item' })
    expect(tab('Item')).toHaveAttribute('aria-controls', panel.id)
    expect(panel).toHaveAttribute('aria-labelledby', tab('Item').id)
    expect(panel).toHaveAttribute('tabindex', '0')
  })

  it('switches on click and reports the value', async () => {
    const onValueChange = vi.fn()
    render(<Fixture defaultValue="item" onValueChange={onValueChange} />)
    await userEvent.click(tab('Map'))
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('map')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Sector grid')
    await userEvent.click(tab('Map'))
    expect(onValueChange).toHaveBeenCalledOnce()
  })

  it('keeps a single tab stop on the selected tab', () => {
    render(<Fixture defaultValue="weapon" />)
    expect(screen.getAllByRole('tab').map((t) => t.tabIndex)).toEqual([-1, 0, -1, -1])
  })

  it('stays reachable by keyboard when no tab is selected', async () => {
    render(<Fixture />)
    expect(screen.queryByRole('tabpanel')).toBeNull()
    expect(screen.getAllByRole('tab').map((t) => t.tabIndex)).toEqual([0, -1, -1, -1])
    await userEvent.tab()
    expect(tab('Item')).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    expect(tab('Weapon')).toHaveAttribute('aria-selected', 'true')
    expect(screen.getAllByRole('tab').map((t) => t.tabIndex)).toEqual([-1, 0, -1, -1])
  })

  it('activates on arrow keys, skipping disabled tabs and wrapping', async () => {
    render(<Fixture defaultValue="item" />)
    tab('Item').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(tab('Weapon')).toHaveFocus()
    expect(tab('Weapon')).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowRight}')
    expect(tab('Map')).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowRight}')
    expect(tab('Item')).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowLeft}')
    expect(tab('Map')).toHaveFocus()
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Sector grid')
  })

  it('jumps with Home and End and ignores the other axis', async () => {
    render(<Fixture defaultValue="weapon" />)
    tab('Weapon').focus()
    await userEvent.keyboard('{End}')
    expect(tab('Map')).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{Home}')
    expect(tab('Item')).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowDown}{ArrowUp}')
    expect(tab('Item')).toHaveAttribute('aria-selected', 'true')
  })

  it('uses ↑/↓ when vertical', async () => {
    render(<Fixture defaultValue="item" orientation="vertical" />)
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical')
    tab('Item').focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(tab('Weapon')).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowRight}')
    expect(tab('Weapon')).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowUp}')
    expect(tab('Item')).toHaveAttribute('aria-selected', 'true')
  })

  it('never activates a disabled tab', async () => {
    const onValueChange = vi.fn()
    render(<Fixture defaultValue="item" onValueChange={onValueChange} />)
    expect(tab('Locked')).toBeDisabled()
    await userEvent.click(tab('Locked'))
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('is fully controlled', async () => {
    const onValueChange = vi.fn()
    const { rerender } = render(<Fixture value="item" onValueChange={onValueChange} />)
    await userEvent.click(tab('Weapon'))
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('weapon')
    expect(tab('Item')).toHaveAttribute('aria-selected', 'true')
    rerender(<Fixture value="weapon" onValueChange={onValueChange} />)
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Sidearm')
  })

  it('keeps inactive panels mounted but hidden with forceMount', () => {
    render(<Fixture defaultValue="item" forceMount />)
    expect(screen.getAllByRole('tabpanel')).toHaveLength(1)
    expect(screen.getAllByRole('tabpanel', { hidden: true })).toHaveLength(3)
    expect(screen.getByText('Sidearm')).not.toBeVisible()
  })

  it('lets onClick and onKeyDown cancel the default', async () => {
    const onValueChange = vi.fn()
    render(
      <Tabs defaultValue="a" onValueChange={onValueChange}>
        <TabsList onKeyDown={(e) => e.preventDefault()}>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b" onClick={(e) => e.preventDefault()}>
            B
          </TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel A</TabsContent>
        <TabsContent value="b">Panel B</TabsContent>
      </Tabs>,
    )
    await userEvent.click(tab('B'))
    tab('A').focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(onValueChange).not.toHaveBeenCalled()
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel A')
  })

  it('throws when parts are used outside <Tabs>', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Tab value="x">x</Tab>)).toThrow(/inside <Tabs>/)
    spy.mockRestore()
  })
})
