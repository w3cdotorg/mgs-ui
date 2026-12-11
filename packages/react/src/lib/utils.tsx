import * as React from 'react'
import { createPortal } from 'react-dom'

/** Join class names, skipping falsy values. */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

/** Controlled / uncontrolled state helper (Radix-style). */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: {
  value?: T
  defaultValue: T
  onChange?: (value: T) => void
}): [T, (next: T | ((prev: T) => T)) => void] {
  const [inner, setInner] = React.useState<T>(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? (value as T) : inner
  const currentRef = React.useRef(current)
  currentRef.current = current
  const onChangeRef = React.useRef(onChange)
  onChangeRef.current = onChange
  const set = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === 'function' ? (next as (p: T) => T)(currentRef.current) : next
      if (Object.is(resolved, currentRef.current)) return
      if (!controlled) setInner(resolved)
      onChangeRef.current?.(resolved)
    },
    [controlled],
  )
  return [current, set]
}

/** Merge several refs into one callback ref. */
export function composeRefs<T>(...refs: Array<React.Ref<T> | undefined>): React.RefCallback<T> {
  return (node) => {
    for (const ref of refs) {
      if (typeof ref === 'function') ref(node)
      else if (ref) (ref as React.MutableRefObject<T | null>).current = node
    }
  }
}

/** Call `handler` when a pointerdown happens outside every given element. */
export function useOutsideClick(
  refs: Array<React.RefObject<HTMLElement | null>>,
  handler: (event: PointerEvent) => void,
  enabled = true,
) {
  const handlerRef = React.useRef(handler)
  handlerRef.current = handler
  React.useEffect(() => {
    if (!enabled) return
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (refs.some((r) => r.current?.contains(target))) return
      handlerRef.current(event)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled])
}

/** Call `handler` on Escape while enabled. */
export function useEscape(handler: (event: KeyboardEvent) => void, enabled = true) {
  const handlerRef = React.useRef(handler)
  handlerRef.current = handler
  React.useEffect(() => {
    if (!enabled) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') handlerRef.current(event)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [enabled])
}

/**
 * Portal into document.body, carrying the nearest data-mgs-theme so
 * portalled overlays keep the active theme.
 */
export function Portal({
  children,
  anchor,
}: {
  children: React.ReactNode
  /** Element whose closest [data-mgs-theme] decides the theme of the portal. */
  anchor?: React.RefObject<HTMLElement | null>
}) {
  // Render synchronously on the client so floating layout and focus traps see the node
  // in the same commit (no one-frame hidden flash).
  const canUseDom = typeof document !== 'undefined'
  const [theme, setTheme] = React.useState<string | null>(() =>
    canUseDom ? document.documentElement.getAttribute('data-mgs-theme') : null,
  )
  React.useLayoutEffect(() => {
    const host = anchor?.current?.closest('[data-mgs-theme]') ?? document.querySelector('[data-mgs-theme]')
    setTheme(host?.getAttribute('data-mgs-theme') ?? null)
  }, [anchor])
  if (!canUseDom) return null
  return createPortal(
    <div className="mgs-portal" data-mgs-theme={theme ?? undefined}>
      {children}
    </div>,
    document.body,
  )
}

export type Side = 'top' | 'bottom' | 'left' | 'right'
export type Align = 'start' | 'center' | 'end'

/**
 * Minimal floating positioning: places `floating` next to `anchor` with
 * fixed coordinates, flipping to the opposite side when it would overflow.
 */
export function useFloating(
  anchor: React.RefObject<HTMLElement | null>,
  floating: React.RefObject<HTMLElement | null>,
  open: boolean,
  {
    side = 'bottom',
    align = 'start',
    offset = 6,
    matchWidth = false,
  }: {
    side?: Side
    align?: Align
    offset?: number
    matchWidth?: boolean
  } = {},
) {
  const [style, setStyle] = React.useState<React.CSSProperties>({
    position: 'fixed',
    top: 0,
    left: 0,
    visibility: 'hidden',
  })
  const [placedSide, setPlacedSide] = React.useState<Side>(side)

  const update = React.useCallback(() => {
    const a = anchor.current
    const f = floating.current
    if (!a || !f) return
    const ar = a.getBoundingClientRect()
    const fr = f.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight
    let s = side
    if (s === 'bottom' && ar.bottom + offset + fr.height > vh && ar.top - offset - fr.height > 0) s = 'top'
    else if (s === 'top' && ar.top - offset - fr.height < 0 && ar.bottom + offset + fr.height < vh) s = 'bottom'
    else if (s === 'right' && ar.right + offset + fr.width > vw && ar.left - offset - fr.width > 0) s = 'left'
    else if (s === 'left' && ar.left - offset - fr.width < 0) s = 'right'

    let top: number
    let left: number
    const width = matchWidth ? ar.width : fr.width
    if (s === 'bottom' || s === 'top') {
      top = s === 'bottom' ? ar.bottom + offset : ar.top - offset - fr.height
      left = align === 'start' ? ar.left : align === 'end' ? ar.right - width : ar.left + ar.width / 2 - width / 2
    } else {
      left = s === 'right' ? ar.right + offset : ar.left - offset - fr.width
      top =
        align === 'start' ? ar.top : align === 'end' ? ar.bottom - fr.height : ar.top + ar.height / 2 - fr.height / 2
    }
    left = Math.max(4, Math.min(left, vw - width - 4))
    top = Math.max(4, Math.min(top, vh - fr.height - 4))
    setPlacedSide(s)
    setStyle({
      position: 'fixed',
      top,
      left,
      ...(matchWidth ? { minWidth: ar.width } : null),
      visibility: 'visible',
    })
  }, [anchor, floating, side, align, offset, matchWidth])

  React.useLayoutEffect(() => {
    if (!open) return
    update()
    const raf = requestAnimationFrame(update)
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [open, update])

  return { style, side: placedSide, update }
}

/** Move focus within a list of items with arrow keys / Home / End. Returns the next index or -1. */
export function nextIndex(
  key: string,
  current: number,
  count: number,
  { orientation = 'vertical', loop = true }: { orientation?: 'vertical' | 'horizontal' | 'both'; loop?: boolean } = {},
): number {
  if (count === 0) return -1
  const prevKeys =
    orientation === 'horizontal' ? ['ArrowLeft'] : orientation === 'vertical' ? ['ArrowUp'] : ['ArrowUp', 'ArrowLeft']
  const nextKeys =
    orientation === 'horizontal'
      ? ['ArrowRight']
      : orientation === 'vertical'
        ? ['ArrowDown']
        : ['ArrowDown', 'ArrowRight']
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  if (nextKeys.includes(key)) {
    if (current + 1 < count) return current + 1
    return loop ? 0 : count - 1
  }
  if (prevKeys.includes(key)) {
    if (current - 1 >= 0) return current - 1
    return loop ? count - 1 : 0
  }
  return -1
}

/** Trap Tab focus inside a container while active; restores focus on unmount. */
export function useFocusTrap(ref: React.RefObject<HTMLElement | null>, active: boolean) {
  React.useEffect(() => {
    if (!active) return
    const previously = document.activeElement as HTMLElement | null
    const node = ref.current
    const selector =
      'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
    const focusables = () => Array.from(node?.querySelectorAll<HTMLElement>(selector) ?? [])
    const first = focusables()[0]
    ;(first ?? node)?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !node) return
      const items = focusables()
      if (items.length === 0) {
        e.preventDefault()
        return
      }
      const firstEl = items[0]
      const lastEl = items[items.length - 1]
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault()
        lastEl.focus()
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault()
        firstEl.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      previously?.focus?.()
    }
  }, [ref, active])
}
