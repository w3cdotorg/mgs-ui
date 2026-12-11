import { render, screen } from '@testing-library/react'
import { Panel, ThemeRoot, nextIndex } from '../index'

describe('core', () => {
  it('renders a panel with a title inside a theme root', () => {
    render(
      <ThemeRoot theme="mgs2">
        <Panel title="Codec">body</Panel>
      </ThemeRoot>,
    )
    expect(screen.getByText('Codec')).toHaveClass('mgs-panel__title')
    expect(screen.getByText('body').closest('[data-mgs-theme]')).toHaveAttribute('data-mgs-theme', 'mgs2')
  })
  it('computes roving indexes', () => {
    expect(nextIndex('ArrowDown', 2, 3)).toBe(0)
    expect(nextIndex('ArrowUp', 0, 3)).toBe(2)
    expect(nextIndex('End', 0, 3)).toBe(2)
    expect(nextIndex('x', 0, 3)).toBe(-1)
  })
})
