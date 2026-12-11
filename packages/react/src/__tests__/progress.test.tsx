import * as React from 'react'
import { render, screen } from '@testing-library/react'
import { Progress, ScrollArea } from '../index'

describe('Progress', () => {
  it('exposes a determinate progressbar', () => {
    render(<Progress value={64} aria-label="Upload" />)
    const bar = screen.getByRole('progressbar')
    expect(bar).toHaveAttribute('aria-valuemin', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '100')
    expect(bar).toHaveAttribute('aria-valuenow', '64')
    expect(bar).not.toHaveAttribute('aria-busy')
  })

  it('is named by its visible label', () => {
    render(<Progress value={10} label="Uploading intel" />)
    expect(screen.getByRole('progressbar', { name: 'Uploading intel' })).toBeInTheDocument()
  })

  it('is indeterminate without a value', () => {
    const { rerender } = render(<Progress label="Signal search" showValue />)
    const bar = screen.getByRole('progressbar', { name: 'Signal search' })
    expect(bar).not.toHaveAttribute('aria-valuenow')
    expect(bar).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByText(/%$/)).toBeNull()
    rerender(<Progress label="Signal search" value={null} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-busy', 'true')
  })

  it('treats 0 as a real value, not as indeterminate', () => {
    render(<Progress value={0} showValue />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
    expect(screen.getByText('0%')).toBeInTheDocument()
  })

  it('shows the rounded percentage relative to max', () => {
    render(<Progress value={7} max={8} showValue />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '8')
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '7')
    expect(screen.getByText('88%')).toBeInTheDocument()
  })

  it('clamps out-of-range values for both the text and aria-valuenow', () => {
    const { rerender } = render(<Progress value={150} showValue />)
    expect(screen.getByText('100%')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
    rerender(<Progress value={-20} showValue />)
    expect(screen.getByText('0%')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
  })

  it('draws the requested number of segments', () => {
    const { rerender } = render(<Progress value={70} segments={10} />)
    expect(screen.getByRole('progressbar').children).toHaveLength(10)
    rerender(<Progress segments={4} />)
    expect(screen.getByRole('progressbar').children).toHaveLength(4)
  })

  it('passes extra props to the root', () => {
    render(<Progress value={1} data-testid="root" tone="danger" size="lg" />)
    expect(screen.getByTestId('root')).toContainElement(screen.getByRole('progressbar'))
  })
})

describe('ScrollArea', () => {
  it('is keyboard focusable so its content can be scrolled', () => {
    render(<ScrollArea>Log line</ScrollArea>)
    const viewport = screen.getByText('Log line')
    expect(viewport).toHaveAttribute('tabindex', '0')
    expect(viewport).not.toHaveAttribute('role')
  })

  it('becomes a named region with a label', () => {
    render(<ScrollArea label="Radio log">Log line</ScrollArea>)
    expect(screen.getByRole('region', { name: 'Radio log' })).toHaveTextContent('Log line')
  })

  it('applies max height and forwards the ref to the viewport', () => {
    const ref = React.createRef<HTMLDivElement>()
    render(
      <ScrollArea ref={ref} maxHeight={120} orientation="both" label="Map" data-testid="root">
        Grid
      </ScrollArea>,
    )
    expect(ref.current).toBe(screen.getByRole('region', { name: 'Map' }))
    expect(ref.current!.style.maxHeight).toBe('120px')
    expect(screen.getByTestId('root')).toContainElement(ref.current)
  })

  it('accepts a CSS length for max height', () => {
    render(<ScrollArea maxHeight="50vh" label="x" />)
    expect(screen.getByRole('region').style.maxHeight).toBe('50vh')
  })
})
