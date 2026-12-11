import * as React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  Button,
  Checkbox,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FrequencyInput,
  Input,
  RadioGroup,
  RadioGroupItem,
  Slider,
  Switch,
  Toggle,
  Alert,
  Spinner,
} from '../index'

describe('batch A', () => {
  it('Button fires onClick and applies variant classes', async () => {
    const onClick = vi.fn()
    render(
      <Button variant="primary" size="lg" onClick={onClick}>
        Go
      </Button>,
    )
    const btn = screen.getByRole('button', { name: 'Go' })
    expect(btn).toHaveClass('mgs-button--primary', 'mgs-button--lg')
    await userEvent.click(btn)
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('Checkbox toggles and supports indeterminate', async () => {
    const onChange = vi.fn()
    render(<Checkbox defaultChecked="indeterminate" onCheckedChange={onChange} aria-label="c" />)
    const box = screen.getByRole('checkbox')
    expect(box).toHaveAttribute('aria-checked', 'mixed')
    await userEvent.click(box)
    expect(box).toHaveAttribute('aria-checked', 'true')
    expect(onChange).toHaveBeenLastCalledWith(true)
  })

  it('Switch is controllable', async () => {
    function C() {
      const [on, setOn] = React.useState(false)
      return <Switch checked={on} onCheckedChange={setOn} aria-label="s" />
    }
    render(<C />)
    const sw = screen.getByRole('switch')
    expect(sw).toHaveAttribute('aria-checked', 'false')
    await userEvent.click(sw)
    expect(sw).toHaveAttribute('aria-checked', 'true')
  })

  it('Toggle sets aria-pressed', async () => {
    render(<Toggle>T</Toggle>)
    const t = screen.getByRole('button', { name: 'T' })
    await userEvent.click(t)
    expect(t).toHaveAttribute('aria-pressed', 'true')
  })

  it('RadioGroup moves selection with arrow keys', async () => {
    const onChange = vi.fn()
    render(
      <RadioGroup defaultValue="a" onValueChange={onChange} aria-label="g">
        <RadioGroupItem value="a">A</RadioGroupItem>
        <RadioGroupItem value="b">B</RadioGroupItem>
        <RadioGroupItem value="c">C</RadioGroupItem>
      </RadioGroup>,
    )
    const [a, b] = screen.getAllByRole('radio')
    expect(a).toHaveAttribute('tabindex', '0')
    expect(b).toHaveAttribute('tabindex', '-1')
    a.focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(b).toHaveFocus()
    expect(b).toHaveAttribute('aria-checked', 'true')
    expect(onChange).toHaveBeenLastCalledWith('b')
  })

  it('Slider responds to keyboard', () => {
    const onChange = vi.fn()
    render(<Slider defaultValue={50} step={5} onValueChange={onChange} aria-label="vol" />)
    const s = screen.getByRole('slider', { name: 'vol' })
    fireEvent.keyDown(s, { key: 'ArrowRight' })
    expect(s).toHaveAttribute('aria-valuenow', '55')
    fireEvent.keyDown(s, { key: 'End' })
    expect(s).toHaveAttribute('aria-valuenow', '100')
    fireEvent.keyDown(s, { key: 'Home' })
    expect(onChange).toHaveBeenLastCalledWith(0)
  })

  it('FrequencyInput formats digits as a frequency', async () => {
    const onChange = vi.fn()
    const onComplete = vi.fn()
    render(<FrequencyInput onValueChange={onChange} onComplete={onComplete} />)
    const input = screen.getByLabelText('Frequency')
    await userEvent.type(input, '14x085')
    expect(onChange).toHaveBeenLastCalledWith('140.85')
    expect(onComplete).toHaveBeenCalledWith('140.85')
  })

  it('Field wires label, description and error to the control', () => {
    render(
      <Field id="cs">
        <FieldLabel>Callsign</FieldLabel>
        <Input />
        <FieldDescription>Help</FieldDescription>
        <FieldError>Bad</FieldError>
      </Field>,
    )
    const input = screen.getByLabelText('Callsign')
    expect(input).toHaveAccessibleDescription('Help Bad')
    expect(screen.getByRole('alert')).toHaveTextContent('Bad')
  })

  it('Alert and Spinner expose live roles', () => {
    render(
      <>
        <Alert variant="danger">Boom</Alert>
        <Spinner label="Scanning" />
      </>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Boom')
    expect(screen.getByRole('status', { name: 'Scanning' })).toBeInTheDocument()
  })
})
