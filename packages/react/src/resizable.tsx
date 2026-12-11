import * as React from 'react'
import { cn } from './lib/utils'

interface GroupContextValue {
  direction: 'horizontal' | 'vertical'
  sizes: number[]
  register: (defaultSize: number | undefined, minSize: number) => number
  resize: (handleIndex: number, deltaPercent: number) => void
  groupRef: React.RefObject<HTMLDivElement | null>
}
const GroupContext = React.createContext<GroupContextValue | null>(null)

export interface ResizablePanelGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: 'horizontal' | 'vertical'
  onLayout?: (sizes: number[]) => void
}

/** Container for ResizablePanel / ResizableHandle children (sizes in percent). */
export function ResizablePanelGroup({
  direction = 'horizontal',
  onLayout,
  className,
  children,
  ...rest
}: ResizablePanelGroupProps) {
  const groupRef = React.useRef<HTMLDivElement>(null)
  const items = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<any>[]
  const panels = items.filter((c) => c.type === ResizablePanel)
  const mins = panels.map((p) => p.props.minSize ?? 10)

  const [sizes, setSizes] = React.useState<number[]>(() => {
    const defs = panels.map((p) => p.props.defaultSize as number | undefined)
    const fixed = defs.reduce<number>((a, d) => a + (d ?? 0), 0)
    const free = defs.filter((d) => d == null).length
    return defs.map((d) => d ?? (free ? (100 - fixed) / free : 0))
  })

  const resize = React.useCallback(
    (h: number, delta: number) => {
      setSizes((prev) => {
        const next = [...prev]
        const a = h
        const b = h + 1
        if (b >= next.length) return prev
        const total = next[a] + next[b]
        const na = Math.min(total - mins[b], Math.max(mins[a], next[a] + delta))
        next[a] = na
        next[b] = total - na
        onLayout?.(next)
        return next
      })
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mins.join(','), onLayout],
  )

  let panelIdx = 0
  let handleIdx = 0
  const content = items.map((child, i) => {
    if (child.type === ResizablePanel) {
      const idx = panelIdx++
      return React.cloneElement(child, { key: child.key ?? i, __size: sizes[idx] })
    }
    if (child.type === ResizableHandle) {
      const idx = handleIdx++
      return React.cloneElement(child, {
        key: child.key ?? i,
        __index: idx,
        __value: sizes[idx],
        __min: mins[idx],
        __max: (sizes[idx] ?? 0) + (sizes[idx + 1] ?? 0) - (mins[idx + 1] ?? 0),
      })
    }
    return child
  })

  const ctx = React.useMemo<GroupContextValue>(
    () => ({ direction, sizes, register: () => 0, resize, groupRef }),
    [direction, sizes, resize],
  )
  return (
    <GroupContext.Provider value={ctx}>
      <div
        ref={groupRef}
        className={cn('mgs-resizable', `mgs-resizable--${direction}`, className)}
        data-direction={direction}
        {...rest}
      >
        {content}
      </div>
    </GroupContext.Provider>
  )
}

export interface ResizablePanelProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Initial size in percent. */
  defaultSize?: number
  /** Minimum size in percent (default 10). */
  minSize?: number
}

export function ResizablePanel({ defaultSize: _d, minSize: _m, className, style, ...rest }: ResizablePanelProps) {
  const { __size, ...props } = rest as typeof rest & { __size?: number }
  return (
    <div
      className={cn('mgs-resizable__panel', className)}
      style={{ flexBasis: `${__size ?? 50}%`, ...style }}
      {...props}
    />
  )
}

export interface ResizableHandleProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Show a grip. */
  withHandle?: boolean
}

export function ResizableHandle({ withHandle = true, className, ...rest }: ResizableHandleProps) {
  const ctx = React.useContext(GroupContext)
  if (!ctx) throw new Error('ResizableHandle must be used inside <ResizablePanelGroup>')
  const {
    __index = 0,
    __value = 50,
    __min = 0,
    __max = 100,
    ...props
  } = rest as typeof rest & {
    __index?: number
    __value?: number
    __min?: number
    __max?: number
  }
  const { direction, resize, groupRef } = ctx
  const [dragging, setDragging] = React.useState(false)

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    const group = groupRef.current
    if (!group) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    setDragging(true)
    let last = direction === 'horizontal' ? e.clientX : e.clientY
    const rect = group.getBoundingClientRect()
    const total = direction === 'horizontal' ? rect.width : rect.height
    const move = (ev: PointerEvent) => {
      const pos = direction === 'horizontal' ? ev.clientX : ev.clientY
      resize(__index, ((pos - last) / total) * 100)
      last = pos
    }
    const up = () => {
      setDragging(false)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2
    const dec = direction === 'horizontal' ? 'ArrowLeft' : 'ArrowUp'
    const inc = direction === 'horizontal' ? 'ArrowRight' : 'ArrowDown'
    if (e.key === dec) resize(__index, -step)
    else if (e.key === inc) resize(__index, step)
    else if (e.key === 'Home') resize(__index, -100)
    else if (e.key === 'End') resize(__index, 100)
    else return
    e.preventDefault()
  }

  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation={direction === 'horizontal' ? 'vertical' : 'horizontal'}
      aria-valuenow={Math.round(__value)}
      aria-valuemin={Math.round(__min)}
      aria-valuemax={Math.round(__max)}
      aria-label="Resize panels"
      data-dragging={dragging || undefined}
      className={cn('mgs-resizable__handle', className)}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      {...props}
    >
      {withHandle && <span className="mgs-resizable__grip" aria-hidden="true" />}
    </div>
  )
}
