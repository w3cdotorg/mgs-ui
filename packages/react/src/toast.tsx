import * as React from 'react'
import { cn, Portal } from './lib/utils'
import { useSound } from './sound'

export type ToastVariant = 'default' | 'success' | 'info' | 'warning' | 'danger'

export interface ToastOptions {
  id?: string
  title?: React.ReactNode
  description?: React.ReactNode
  variant?: ToastVariant
  /** Auto-dismiss delay in ms (default 4000). Use Infinity to keep it until dismissed. */
  duration?: number
  action?: { label: string; onClick: () => void }
}

export interface ToastRecord extends ToastOptions {
  id: string
}

/* ---------- tiny external store ---------- */
let records: ToastRecord[] = []
const listeners = new Set<() => void>()
let counter = 0
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
const getSnapshot = () => records

function isOptions(input: unknown): input is ToastOptions {
  return typeof input === 'object' && input !== null && !React.isValidElement(input) && !Array.isArray(input)
}

function dismiss(id?: string) {
  records = id === undefined ? [] : records.filter((r) => r.id !== id)
  emit()
}

type ToastInput = React.ReactNode | ToastOptions
type ToastFn = {
  (input: ToastInput): string
  success: (title: React.ReactNode, options?: ToastOptions) => string
  info: (title: React.ReactNode, options?: ToastOptions) => string
  warning: (title: React.ReactNode, options?: ToastOptions) => string
  danger: (title: React.ReactNode, options?: ToastOptions) => string
  dismiss: (id?: string) => void
}

/** Show a toast from anywhere (a <Toaster /> must be mounted). Returns its id. */
export const toast: ToastFn = Object.assign(
  (input: ToastInput) => {
    const options: ToastOptions = isOptions(input) ? input : { title: input }
    const id = options.id ?? `mgs-toast-${++counter}`
    const record: ToastRecord = { ...options, id }
    records = records.some((r) => r.id === id) ? records.map((r) => (r.id === id ? record : r)) : [...records, record]
    emit()
    return id
  },
  {
    success: (title: React.ReactNode, o?: ToastOptions) => toast({ ...o, title, variant: 'success' }),
    info: (title: React.ReactNode, o?: ToastOptions) => toast({ ...o, title, variant: 'info' }),
    warning: (title: React.ReactNode, o?: ToastOptions) => toast({ ...o, title, variant: 'warning' }),
    danger: (title: React.ReactNode, o?: ToastOptions) => toast({ ...o, title, variant: 'danger' }),
    dismiss,
  },
)

/** Hook access to the toast store. */
export function useToast() {
  const toasts = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return { toasts, toast, dismiss }
}

export type ToasterPosition = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'

export interface ToasterProps {
  position?: ToasterPosition
  /** Maximum toasts shown at once (oldest hidden first). */
  max?: number
  className?: string
}

/** Renders the toast stack. Mount once, near the root. */
export function Toaster({ position = 'bottom-right', max = 4, className }: ToasterProps) {
  const { toasts } = useToast()
  const { play } = useSound()
  const seen = React.useRef(new Set<string>())
  React.useEffect(() => {
    for (const t of toasts) {
      if (seen.current.has(t.id)) continue
      seen.current.add(t.id)
      play(t.variant === 'danger' ? 'error' : 'toast')
    }
  }, [toasts, play])
  const visible = toasts.slice(-max)
  return (
    <Portal>
      <section
        aria-label="Notifications"
        className={cn('mgs-toaster', `mgs-toaster--${position}`, className)}
      >
        <ol className="mgs-toaster__list">
          {visible.map((t) => (
            <ToastItem key={t.id} record={t} />
          ))}
        </ol>
      </section>
    </Portal>
  )
}

const VARIANT_TAG: Record<ToastVariant, string> = {
  default: 'MSG',
  success: 'OK',
  info: 'INFO',
  warning: 'CAUTION',
  danger: 'ALERT',
}

function ToastItem({ record }: { record: ToastRecord }) {
  const { id, title, description, variant = 'default', duration = 4000, action } = record
  const [paused, setPaused] = React.useState(false)
  React.useEffect(() => {
    if (paused || !Number.isFinite(duration)) return
    const t = setTimeout(() => dismiss(id), duration)
    return () => clearTimeout(t)
  }, [id, duration, paused])
  return (
    <li
      role={variant === 'danger' ? 'alert' : 'status'}
      aria-live={variant === 'danger' ? 'assertive' : 'polite'}
      aria-atomic="true"
      className={cn('mgs-toast', `mgs-toast--${variant}`)}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className="mgs-toast__tag" aria-hidden="true">
        {VARIANT_TAG[variant]}
      </span>
      <div className="mgs-toast__body">
        {title != null && <div className="mgs-toast__title">{title}</div>}
        {description != null && <div className="mgs-toast__description">{description}</div>}
      </div>
      {action && (
        <button
          type="button"
          className="mgs-toast__action"
          onClick={() => {
            action.onClick()
            dismiss(id)
          }}
        >
          {action.label}
        </button>
      )}
      <button type="button" className="mgs-toast__close" aria-label="Dismiss" onClick={() => dismiss(id)}>
        <span aria-hidden="true">✕</span>
      </button>
      {Number.isFinite(duration) && (
        <span
          className="mgs-toast__timer"
          aria-hidden="true"
          style={{ animationDuration: `${duration}ms`, animationPlayState: paused ? 'paused' : 'running' }}
        />
      )}
    </li>
  )
}
