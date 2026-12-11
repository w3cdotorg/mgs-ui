import * as React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FrequencyInput, InputOTP } from '../index'

describe('InputOTP', () => {
  it('is a single labelled native input', () => {
    render(<InputOTP />)
    const input = screen.getByRole('textbox', { name: 'One-time code' })
    // No native maxlength: it would truncate pasted text before separators are stripped.
    expect(input).not.toHaveAttribute('maxlength')
    expect(input).toHaveAttribute('inputmode', 'numeric')
    expect(input).toHaveAttribute('autocomplete', 'one-time-code')
  })

  it('accepts digits only and reports each change', async () => {
    const onValueChange = vi.fn()
    render(<InputOTP length={4} onValueChange={onValueChange} />)
    const input = screen.getByRole('textbox')
    await userEvent.type(input, '1a2-3')
    expect(input).toHaveValue('123')
    expect(onValueChange.mock.calls.map((c) => c[0])).toEqual(['1', '12', '123'])
  })

  it('calls onComplete once when the last slot is filled', async () => {
    const onComplete = vi.fn()
    render(<InputOTP length={4} onComplete={onComplete} />)
    const input = screen.getByRole('textbox')
    await userEvent.type(input, '12345')
    expect(input).toHaveValue('1234')
    expect(onComplete).toHaveBeenCalledExactlyOnceWith('1234')
  })

  it('handles backspace and can complete again', async () => {
    const onComplete = vi.fn()
    const onValueChange = vi.fn()
    render(<InputOTP length={3} onComplete={onComplete} onValueChange={onValueChange} />)
    const input = screen.getByRole('textbox')
    await userEvent.type(input, '123')
    await userEvent.type(input, '{Backspace}')
    expect(input).toHaveValue('12')
    expect(onValueChange).toHaveBeenLastCalledWith('12')
    await userEvent.type(input, '9')
    expect(onComplete).toHaveBeenCalledTimes(2)
    expect(onComplete).toHaveBeenLastCalledWith('129')
  })

  it('sanitizes and truncates pasted text', async () => {
    const onComplete = vi.fn()
    render(<InputOTP length={6} onComplete={onComplete} />)
    const input = screen.getByRole('textbox')
    act(() => input.focus())
    await userEvent.paste('12-34 56 78')
    expect(input).toHaveValue('123456')
    expect(onComplete).toHaveBeenCalledExactlyOnceWith('123456')
  })

  it('supports a custom pattern', async () => {
    render(<InputOTP length={4} pattern={/[A-F]/} aria-label="Hex" />)
    const input = screen.getByRole('textbox', { name: 'Hex' })
    expect(input).toHaveAttribute('inputmode', 'text')
    await userEvent.type(input, 'AZ1FB')
    expect(input).toHaveValue('AFB')
  })

  it('honours defaultValue and the controlled value', () => {
    const onValueChange = vi.fn()
    const { rerender } = render(<InputOTP defaultValue="42" />)
    expect(screen.getByRole('textbox')).toHaveValue('42')
    rerender(<InputOTP key="c" value="12" onValueChange={onValueChange} />)
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: '123' } })
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('123')
    expect(input).toHaveValue('12')
  })

  it('mirrors characters in decorative slots with separators', async () => {
    const { container } = render(<InputOTP length={4} separators={[1]} separator="·" data-testid="otp" />)
    await userEvent.type(screen.getByRole('textbox'), '12')
    const decorative = Array.from(container.querySelectorAll('[data-testid="otp"] > [aria-hidden="true"]'))
    expect(decorative.map((el) => el.textContent)).toEqual(['1', '2', '·', '', ''])
  })

  it('focuses the input when the slots are clicked', async () => {
    render(<InputOTP data-testid="otp" />)
    await userEvent.click(screen.getByTestId('otp'))
    expect(screen.getByRole('textbox')).toHaveFocus()
  })

  it('can be disabled and named for forms', () => {
    const { container } = render(
      <form>
        <InputOTP name="code" defaultValue="77" />
        <InputOTP name="locked" disabled />
      </form>,
    )
    expect(new FormData(container.querySelector('form')!).get('code')).toBe('77')
    expect(screen.getAllByRole('textbox')[1]).toBeDisabled()
  })

  it('forwards object and callback refs to the input', () => {
    const objectRef = React.createRef<HTMLInputElement>()
    const callbackRef = vi.fn()
    render(
      <>
        <InputOTP ref={objectRef} aria-label="a" />
        <InputOTP ref={callbackRef} aria-label="b" />
      </>,
    )
    expect(objectRef.current).toBe(screen.getByRole('textbox', { name: 'a' }))
    expect(callbackRef).toHaveBeenCalledWith(screen.getByRole('textbox', { name: 'b' }))
  })
})

describe('FrequencyInput', () => {
  it('is labelled "Frequency" and shows the unit', () => {
    render(<FrequencyInput />)
    expect(screen.getByRole('textbox', { name: 'Frequency' })).toBeInTheDocument()
    expect(screen.getByText('MHz')).toBeInTheDocument()
  })

  it('hides the unit when set to null', () => {
    render(<FrequencyInput unit={null} />)
    expect(screen.queryByText('MHz')).toBeNull()
  })

  it('formats the value with a decimal point once decimals start', async () => {
    const onValueChange = vi.fn()
    const onComplete = vi.fn()
    render(<FrequencyInput onValueChange={onValueChange} onComplete={onComplete} />)
    await userEvent.type(screen.getByRole('textbox'), '14085')
    expect(onValueChange.mock.calls.map((c) => c[0])).toEqual(['1', '14', '140', '140.8', '140.85'])
    expect(onComplete).toHaveBeenCalledExactlyOnceWith('140.85')
  })

  it('accepts a formatted value and default value', () => {
    const { rerender } = render(<FrequencyInput defaultValue="141.12" />)
    expect(screen.getByRole('textbox')).toHaveValue('14112')
    rerender(<FrequencyInput key="c" value="140.8" onValueChange={() => {}} />)
    expect(screen.getByRole('textbox')).toHaveValue('1408')
  })

  it('accepts a pasted frequency that includes the dot', async () => {
    const onComplete = vi.fn()
    render(<FrequencyInput onComplete={onComplete} />)
    act(() => screen.getByRole('textbox').focus())
    await userEvent.paste('140.85')
    expect(screen.getByRole('textbox')).toHaveValue('14085')
    expect(onComplete).toHaveBeenCalledExactlyOnceWith('140.85')
  })

  it('supports other digit layouts', async () => {
    const onComplete = vi.fn()
    render(<FrequencyInput integerDigits={2} decimalDigits={1} onComplete={onComplete} />)
    await userEvent.type(screen.getByRole('textbox'), '987')
    expect(onComplete).toHaveBeenCalledExactlyOnceWith('98.7')
  })

  it('draws the dot between integer and decimal slots', () => {
    const { container } = render(<FrequencyInput defaultValue="140.85" />)
    const texts = Array.from(container.querySelectorAll('[aria-hidden="true"]'))
      .filter((el) => el.children.length === 0)
      .map((el) => el.textContent)
    expect(texts.join('')).toBe('140.85')
  })
})
