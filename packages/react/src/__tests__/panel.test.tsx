import * as React from 'react'
import { render, screen } from '@testing-library/react'
import { MGS_THEMES, Panel, ThemeRoot } from '../index'

describe('Panel', () => {
  it('renders its children', () => {
    render(<Panel data-testid="p">Thermal goggles</Panel>)
    expect(screen.getByTestId('p')).toHaveTextContent('Thermal goggles')
  })

  it('renders a title strip before the content only when a title is given', () => {
    const { rerender } = render(<Panel data-testid="p">Body</Panel>)
    expect(screen.getByTestId('p')).toHaveTextContent(/^Body$/)
    rerender(
      <Panel data-testid="p" title="Equipment">
        Body
      </Panel>,
    )
    expect(screen.getByTestId('p')).toHaveTextContent(/^EquipmentBody$/)
    rerender(
      <Panel data-testid="p" title={0}>
        Body
      </Panel>,
    )
    expect(screen.getByTestId('p')).toHaveTextContent(/^0Body$/)
  })

  it('accepts rich title nodes', () => {
    render(
      <Panel title={<strong>Alert</strong>} data-testid="p">
        Body
      </Panel>,
    )
    expect(screen.getByText('Alert').tagName).toBe('STRONG')
  })

  it('keeps its decorative frame out of the accessibility tree', () => {
    render(<Panel data-testid="p">Body</Panel>)
    const decorative = screen.getByTestId('p').querySelectorAll('[aria-hidden="true"]')
    expect(decorative.length).toBeGreaterThan(0)
    for (const el of Array.from(decorative)) expect(el).toBeEmptyDOMElement()
  })

  it('forwards its ref and arbitrary DOM props, without leaking variant flags to the DOM', () => {
    const ref = React.createRef<HTMLDivElement>()
    render(
      <Panel ref={ref} role="region" aria-label="Status" id="status" compact flush raised glow danger clean brackets>
        Body
      </Panel>,
    )
    const region = screen.getByRole('region', { name: 'Status' })
    expect(ref.current).toBe(region)
    expect(region).toHaveAttribute('id', 'status')
    for (const flag of ['compact', 'flush', 'raised', 'glow', 'danger', 'clean', 'brackets', 'title']) {
      expect(region).not.toHaveAttribute(flag)
    }
  })

  it('merges a custom class name with its own', () => {
    render(
      <Panel className="custom" data-testid="p">
        Body
      </Panel>,
    )
    const classes = screen.getByTestId('p').className.split(' ')
    expect(classes).toContain('custom')
    expect(classes.length).toBeGreaterThan(1)
  })
})

describe('ThemeRoot', () => {
  it('defaults to the mgs1 theme', () => {
    render(<ThemeRoot data-testid="root">App</ThemeRoot>)
    expect(screen.getByTestId('root')).toHaveAttribute('data-mgs-theme', 'mgs1')
  })

  it.each(['mgs1', 'mgs2', 'mgs3'] as const)('applies the %s theme to its subtree', (theme) => {
    render(
      <ThemeRoot theme={theme}>
        <Panel data-testid="p">Body</Panel>
      </ThemeRoot>,
    )
    expect(screen.getByTestId('p').closest('[data-mgs-theme]')).toHaveAttribute('data-mgs-theme', theme)
  })

  it('lets nested roots override the theme', () => {
    render(
      <ThemeRoot theme="mgs1">
        <ThemeRoot theme="mgs3">
          <span>Inner</span>
        </ThemeRoot>
        <span>Outer</span>
      </ThemeRoot>,
    )
    expect(screen.getByText('Inner').closest('[data-mgs-theme]')).toHaveAttribute('data-mgs-theme', 'mgs3')
    expect(screen.getByText('Outer').closest('[data-mgs-theme]')).toHaveAttribute('data-mgs-theme', 'mgs1')
  })

  it('forwards its ref, class name and props, with or without the CRT overlay', () => {
    const ref = React.createRef<HTMLDivElement>()
    const { rerender } = render(
      <ThemeRoot ref={ref} className="app" id="root" data-testid="root">
        App
      </ThemeRoot>,
    )
    expect(ref.current).toBe(screen.getByTestId('root'))
    expect(ref.current).toHaveAttribute('id', 'root')
    const plain = ref.current!.className.split(' ')
    expect(plain).toContain('app')
    rerender(
      <ThemeRoot ref={ref} className="app" id="root" data-testid="root" crt>
        App
      </ThemeRoot>,
    )
    expect(ref.current!.className.split(' ').length).toBe(plain.length + 1)
    expect(ref.current).not.toHaveAttribute('crt')
  })
})

describe('MGS_THEMES', () => {
  it('lists the three eras in release order with unique values', () => {
    expect(MGS_THEMES.map((t) => t.value)).toEqual(['mgs1', 'mgs2', 'mgs3'])
    expect(MGS_THEMES.map((t) => t.year)).toEqual([1998, 2001, 2004])
    for (const theme of MGS_THEMES) {
      expect(theme.label).not.toBe('')
      expect(theme.description).not.toBe('')
    }
  })
})
