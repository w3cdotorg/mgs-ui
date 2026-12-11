import * as React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldLabel,
  Input,
  InputGroup,
  InputGroupAddon,
  Textarea,
  useField,
} from '../index'

describe('Input', () => {
  it('defaults to a text input and accepts typing', async () => {
    const onChange = vi.fn()
    render(<Input aria-label="Codename" onChange={onChange} />)
    const input = screen.getByRole('textbox', { name: 'Codename' })
    expect(input).toHaveAttribute('type', 'text')
    await userEvent.type(input, 'Kestrel')
    expect(input).toHaveValue('Kestrel')
    expect(onChange).toHaveBeenCalledTimes(7)
  })

  it('sets aria-invalid when invalid', () => {
    const { rerender } = render(<Input aria-label="x" />)
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid')
    rerender(<Input aria-label="x" invalid />)
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true')
  })

  it('forwards ref, type and disabled', () => {
    const ref = React.createRef<HTMLInputElement>()
    render(<Input ref={ref} type="password" disabled placeholder="pw" />)
    expect(ref.current).toBe(screen.getByPlaceholderText('pw'))
    expect(ref.current).toHaveAttribute('type', 'password')
    expect(ref.current).toBeDisabled()
  })
})

describe('Textarea', () => {
  it('renders a multi-line textbox with 4 rows by default', async () => {
    render(<Textarea aria-label="Log" />)
    const area = screen.getByRole('textbox', { name: 'Log' })
    expect(area.tagName).toBe('TEXTAREA')
    expect(area).toHaveAttribute('rows', '4')
    await userEvent.type(area, 'line')
    expect(area).toHaveValue('line')
  })

  it('sets aria-invalid when invalid and forwards its ref', () => {
    const ref = React.createRef<HTMLTextAreaElement>()
    render(<Textarea ref={ref} aria-label="Log" invalid rows={2} />)
    expect(ref.current).toHaveAttribute('aria-invalid', 'true')
    expect(ref.current).toHaveAttribute('rows', '2')
  })
})

describe('InputGroup', () => {
  it('wraps an input with addons', () => {
    render(
      <InputGroup data-testid="g">
        <InputGroupAddon>FREQ</InputGroupAddon>
        <Input aria-label="Frequency" defaultValue="141.12" />
        <InputGroupAddon>MHz</InputGroupAddon>
      </InputGroup>,
    )
    const group = screen.getByTestId('g')
    expect(group).toHaveTextContent('FREQ')
    expect(group).toHaveTextContent('MHz')
    expect(group).toContainElement(screen.getByRole('textbox', { name: 'Frequency' }))
  })
})

describe('Field', () => {
  it('links the label to the control', () => {
    render(
      <Field>
        <FieldLabel>Callsign</FieldLabel>
        <Input />
      </Field>,
    )
    const input = screen.getByLabelText('Callsign')
    expect(input.id).not.toBe('')
    expect(input).not.toHaveAttribute('aria-describedby')
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('uses an explicit id', () => {
    render(
      <Field id="callsign">
        <FieldLabel>Callsign</FieldLabel>
        <Input />
      </Field>,
    )
    expect(screen.getByLabelText('Callsign')).toHaveAttribute('id', 'callsign')
  })

  it('describes the control with the description', () => {
    render(
      <Field>
        <FieldLabel>Callsign</FieldLabel>
        <Input />
        <FieldDescription>3 to 12 letters.</FieldDescription>
      </Field>,
    )
    expect(screen.getByLabelText('Callsign')).toHaveAccessibleDescription('3 to 12 letters.')
  })

  it('marks the control invalid and announces the error', () => {
    render(
      <Field>
        <FieldLabel>Callsign</FieldLabel>
        <Input />
        <FieldDescription>3 to 12 letters.</FieldDescription>
        <FieldError>Too short.</FieldError>
      </Field>,
    )
    const input = screen.getByLabelText('Callsign')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('3 to 12 letters. Too short.')
    expect(screen.getByRole('alert')).toHaveTextContent('Too short.')
  })

  it('renders nothing for an empty error and clears the invalid state', () => {
    const Demo = ({ error }: { error?: string }) => (
      <Field>
        <FieldLabel>Callsign</FieldLabel>
        <Input />
        <FieldError>{error}</FieldError>
      </Field>
    )
    const { rerender } = render(<Demo error="Required" />)
    expect(screen.getByLabelText('Callsign')).toHaveAttribute('aria-invalid', 'true')
    rerender(<Demo />)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByLabelText('Callsign')).not.toHaveAttribute('aria-invalid')
    expect(screen.getByLabelText('Callsign')).not.toHaveAttribute('aria-describedby')
    rerender(<Demo error="" />)
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('wires a Textarea the same way', () => {
    render(
      <Field>
        <FieldLabel>Notes</FieldLabel>
        <Textarea />
        <FieldError>Missing</FieldError>
      </Field>,
    )
    const area = screen.getByLabelText('Notes')
    expect(area.tagName).toBe('TEXTAREA')
    expect(area).toHaveAttribute('aria-invalid', 'true')
    expect(area).toHaveAccessibleDescription('Missing')
  })

  it('lets the control keep its own id and description', () => {
    render(
      <Field>
        <FieldLabel htmlFor="own">Callsign</FieldLabel>
        <Input id="own" aria-describedby="elsewhere" />
        <FieldDescription>Ignored</FieldDescription>
        <span id="elsewhere">Custom help</span>
      </Field>,
    )
    const input = screen.getByLabelText('Callsign')
    expect(input).toHaveAttribute('id', 'own')
    expect(input).toHaveAccessibleDescription('Custom help')
  })

  it('FieldControl spreads the field wiring onto any child', () => {
    render(
      <Field id="mode">
        <FieldLabel>Mode</FieldLabel>
        <FieldControl>
          <select>
            <option>Stealth</option>
          </select>
        </FieldControl>
        <FieldDescription>Pick one.</FieldDescription>
        <FieldError>Required</FieldError>
      </Field>,
    )
    const select = screen.getByLabelText('Mode')
    expect(select).toHaveAttribute('id', 'mode')
    expect(select).toHaveAttribute('aria-invalid', 'true')
    expect(select).toHaveAccessibleDescription('Pick one. Required')
  })

  it('FieldControl is a pass-through outside a Field', () => {
    render(
      <FieldControl>
        <input aria-label="solo" />
      </FieldControl>,
    )
    const input = screen.getByRole('textbox', { name: 'solo' })
    expect(input).not.toHaveAttribute('id')
    expect(input).not.toHaveAttribute('aria-describedby')
  })

  it('useField returns null outside a Field and ids inside', () => {
    const seen: Array<ReturnType<typeof useField>> = []
    const Probe = () => {
      seen.push(useField())
      return null
    }
    render(<Probe />)
    expect(seen.at(-1)).toBeNull()
    render(
      <Field id="f1">
        <Probe />
      </Field>,
    )
    expect(seen.at(-1)).toEqual({ id: 'f1', 'aria-describedby': undefined, 'aria-invalid': undefined })
  })

  it('forwards the root ref', () => {
    const ref = React.createRef<HTMLDivElement>()
    render(<Field ref={ref} data-testid="f" orientation="horizontal" />)
    expect(ref.current).toBe(screen.getByTestId('f'))
  })
})
