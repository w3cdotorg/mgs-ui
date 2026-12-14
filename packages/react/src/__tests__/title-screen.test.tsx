import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { Codec, TitleScreen } from '../index'

describe('TitleScreen', () => {
  it('renders kicker, title, prompt and footer', () => {
    render(<TitleScreen kicker="Kicker" title="Glass Heron" footer="Small print" />)
    expect(screen.getByText('Kicker')).toBeInTheDocument()
    expect(screen.getByText('Glass Heron')).toBeInTheDocument()
    expect(screen.getByText('Press start button')).toBeInTheDocument()
    expect(screen.getByText('Small print')).toBeInTheDocument()
    // Without onStart the prompt is plain text, not a control.
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('renders the optional second title line after the title', () => {
    const { rerender } = render(<TitleScreen title="Glass Heron" />)
    expect(screen.queryByText('Relay')).toBeNull()
    rerender(<TitleScreen title="Glass Heron" subtitle="Relay" />)
    const title = screen.getByText('Glass Heron')
    const subtitle = screen.getByText('Relay')
    expect(title.compareDocumentPosition(subtitle) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('accepts rich content in the title, such as an accented numeral', () => {
    render(
      <TitleScreen
        title={
          <>
            Glass Heron <em>2</em>
          </>
        }
      />,
    )
    const accent = screen.getByText('2')
    expect(accent.tagName).toBe('EM')
    expect(accent.parentElement).toHaveTextContent('Glass Heron 2')
  })

  it('makes the prompt a button that calls onStart on click and keyboard', async () => {
    const onStart = vi.fn()
    const user = userEvent.setup()
    render(<TitleScreen title="T" prompt="Start" onStart={onStart} />)
    const button = screen.getByRole('button', { name: 'Start' })
    await user.click(button)
    button.focus()
    await user.keyboard('{Enter}')
    expect(onStart).toHaveBeenCalledTimes(2)
  })
})

describe('Codec showNames', () => {
  it('always exposes party names and only flags them as drawn when asked', () => {
    const { rerender, container } = render(
      <Codec frequency={140.85} left={{ name: 'Kestrel' }} right={{ name: 'Overwatch' }} sound={false} />,
    )
    expect(screen.getByText('Kestrel')).toBeInTheDocument()
    expect(container.querySelector('.mgs-codec--names')).toBeNull()
    rerender(
      <Codec frequency={140.85} left={{ name: 'Kestrel' }} right={{ name: 'Overwatch' }} sound={false} showNames />,
    )
    expect(container.querySelector('.mgs-codec--names')).not.toBeNull()
  })
})
