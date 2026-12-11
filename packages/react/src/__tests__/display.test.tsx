import * as React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Kbd,
  Label,
  Separator,
  Skeleton,
  Spinner,
} from '../index'

describe('Badge', () => {
  it('renders its label and forwards props', () => {
    const ref = React.createRef<HTMLSpanElement>()
    render(
      <Badge ref={ref} variant="danger" data-testid="b">
        Alert
      </Badge>,
    )
    expect(screen.getByTestId('b')).toHaveTextContent('Alert')
    expect(ref.current).toBe(screen.getByTestId('b'))
  })

  it('hides the status dot from assistive tech', () => {
    render(
      <Badge dot data-testid="b">
        Online
      </Badge>,
    )
    const badge = screen.getByTestId('b')
    expect(badge.querySelector('[aria-hidden="true"]')).not.toBeNull()
    expect(badge).toHaveTextContent(/^Online$/)
  })
})

describe('Card', () => {
  it('composes header, title, description, content and footer', () => {
    render(
      <Card data-testid="card">
        <CardHeader>
          <CardTitle>Operation</CardTitle>
          <CardDescription>Brief</CardDescription>
        </CardHeader>
        <CardContent>Body</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>,
    )
    const card = screen.getByTestId('card')
    expect(screen.getByRole('heading', { level: 3, name: 'Operation' })).toBeInTheDocument()
    expect(card).toHaveTextContent('Brief')
    expect(card).toHaveTextContent('Body')
    expect(card).toHaveTextContent('Footer')
  })

  it('forwards refs on every part', () => {
    const refs = Array.from({ length: 6 }, () => React.createRef<any>())
    render(
      <Card ref={refs[0]}>
        <CardHeader ref={refs[1]}>
          <CardTitle ref={refs[2]}>T</CardTitle>
          <CardDescription ref={refs[3]}>D</CardDescription>
        </CardHeader>
        <CardContent ref={refs[4]}>C</CardContent>
        <CardFooter ref={refs[5]}>F</CardFooter>
      </Card>,
    )
    for (const ref of refs) expect(ref.current).toBeInstanceOf(HTMLElement)
  })
})

describe('Alert', () => {
  it.each([
    ['info', 'status'],
    ['success', 'status'],
    ['warning', 'alert'],
    ['danger', 'alert'],
  ] as const)('uses role=%s → %s', (variant, role) => {
    render(
      <Alert variant={variant}>
        <AlertTitle>Title</AlertTitle>
        <AlertDescription>Details</AlertDescription>
      </Alert>,
    )
    const el = screen.getByRole(role)
    expect(el).toHaveTextContent('Title')
    expect(el).toHaveTextContent('Details')
  })

  it('defaults to a polite status', () => {
    render(<Alert>Saved</Alert>)
    expect(screen.getByRole('status')).toHaveTextContent('Saved')
  })

  it('lets the role be overridden', () => {
    render(
      <Alert variant="danger" role="note">
        Note
      </Alert>,
    )
    expect(screen.getByRole('note')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('hides the default glyph from assistive tech and supports a custom or no icon', () => {
    const { rerender } = render(<Alert variant="warning">Low battery</Alert>)
    const alert = screen.getByRole('alert')
    const glyph = alert.querySelector('[aria-hidden="true"]')
    expect(glyph).toHaveTextContent('!')

    rerender(
      <Alert variant="warning" icon={<svg data-testid="icon" />}>
        Low battery
      </Alert>,
    )
    expect(screen.getByTestId('icon')).toBeInTheDocument()

    rerender(
      <Alert variant="warning" icon={null}>
        Low battery
      </Alert>,
    )
    expect(screen.getByRole('alert').querySelector('[aria-hidden="true"]')).toBeNull()
  })
})

describe('Separator', () => {
  it('is decorative by default', () => {
    render(<Separator data-testid="s" />)
    expect(screen.queryByRole('separator')).toBeNull()
    expect(screen.getByTestId('s')).toHaveAttribute('role', 'none')
    expect(screen.getByTestId('s')).not.toHaveAttribute('aria-orientation')
  })

  it('exposes a separator with its orientation when not decorative', () => {
    render(<Separator decorative={false} orientation="vertical" />)
    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical')
  })

  it('shows a label only when horizontal', () => {
    const { rerender } = render(<Separator label="Optional" data-testid="s" />)
    expect(screen.getByTestId('s')).toHaveTextContent('Optional')
    rerender(<Separator label="Optional" orientation="vertical" data-testid="s" />)
    expect(screen.getByTestId('s')).not.toHaveTextContent('Optional')
  })
})

describe('Label', () => {
  it('labels a control through htmlFor', () => {
    render(
      <>
        <Label htmlFor="cs">Callsign</Label>
        <input id="cs" />
      </>,
    )
    expect(screen.getByLabelText('Callsign')).toHaveAttribute('id', 'cs')
  })

  it('keeps the required marker out of the accessible name', () => {
    render(
      <>
        <Label htmlFor="cs" required>
          Callsign
        </Label>
        <input id="cs" />
      </>,
    )
    expect(screen.getByRole('textbox', { name: 'Callsign' })).toBeInTheDocument()
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('Kbd', () => {
  it('renders a <kbd> element', () => {
    render(<Kbd data-testid="k">Esc</Kbd>)
    const kbd = screen.getByTestId('k')
    expect(kbd.tagName).toBe('KBD')
    expect(kbd).toHaveTextContent('Esc')
  })
})

describe('Skeleton', () => {
  it('is hidden from assistive tech and takes dimensions', () => {
    render(<Skeleton width={120} height="2em" data-testid="sk" />)
    const sk = screen.getByTestId('sk')
    expect(sk).toHaveAttribute('aria-hidden', 'true')
    expect(sk.style.width).toBe('120px')
    expect(sk.style.height).toBe('2em')
  })

  it('supports the text-line shape and custom styles', () => {
    render(<Skeleton text style={{ opacity: 0.5 }} data-testid="sk" />)
    const sk = screen.getByTestId('sk')
    expect(sk).toHaveAttribute('aria-hidden', 'true')
    expect(sk.style.opacity).toBe('0.5')
  })
})

describe('Spinner', () => {
  it('announces a default loading label', () => {
    render(<Spinner />)
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument()
  })

  it.each(['bars', 'radar'] as const)('supports the %s variant with a custom label', (variant) => {
    render(<Spinner variant={variant} label="Decrypting" />)
    const status = screen.getByRole('status', { name: 'Decrypting' })
    // Everything drawn inside is decorative.
    for (const child of Array.from(status.children)) expect(child).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('Avatar', () => {
  it('shows the fallback until the image loads, then swaps', () => {
    render(
      <Avatar>
        <AvatarImage src="/portrait.png" alt="Kestrel" />
        <AvatarFallback>KS</AvatarFallback>
      </Avatar>,
    )
    expect(screen.getByText('KS')).toBeInTheDocument()
    fireEvent.load(screen.getByAltText('Kestrel'))
    expect(screen.queryByText('KS')).toBeNull()
    expect(screen.getByAltText('Kestrel')).toBeInTheDocument()
  })

  it('removes the image and keeps the fallback on error', () => {
    const onError = vi.fn()
    render(
      <Avatar>
        <AvatarImage src="/broken.png" alt="Kestrel" onError={onError} />
        <AvatarFallback>KS</AvatarFallback>
      </Avatar>,
    )
    fireEvent.error(screen.getByAltText('Kestrel'))
    expect(onError).toHaveBeenCalledOnce()
    expect(screen.queryByAltText('Kestrel')).toBeNull()
    expect(screen.getByText('KS')).toBeInTheDocument()
  })

  it('renders only the fallback when there is no src', () => {
    render(
      <Avatar>
        <AvatarImage alt="Nobody" />
        <AvatarFallback>??</AvatarFallback>
      </Avatar>,
    )
    expect(screen.queryByAltText('Nobody')).toBeNull()
    expect(screen.getByText('??')).toBeInTheDocument()
  })

  it('retries when the src changes after an error', () => {
    const { rerender } = render(
      <Avatar>
        <AvatarImage src="/broken.png" alt="Kestrel" />
        <AvatarFallback>KS</AvatarFallback>
      </Avatar>,
    )
    fireEvent.error(screen.getByAltText('Kestrel'))
    rerender(
      <Avatar>
        <AvatarImage src="/good.png" alt="Kestrel" />
        <AvatarFallback>KS</AvatarFallback>
      </Avatar>,
    )
    expect(screen.getByAltText('Kestrel')).toHaveAttribute('src', '/good.png')
  })

  it('calls onLoad and forwards the root ref', () => {
    const onLoad = vi.fn()
    const ref = React.createRef<HTMLSpanElement>()
    render(
      <Avatar ref={ref} data-testid="a">
        <AvatarImage src="/p.png" alt="P" onLoad={onLoad} />
      </Avatar>,
    )
    fireEvent.load(screen.getByAltText('P'))
    expect(onLoad).toHaveBeenCalledOnce()
    expect(ref.current).toBe(screen.getByTestId('a'))
  })
})
