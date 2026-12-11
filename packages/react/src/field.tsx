import * as React from 'react'
import { cn } from './lib/utils'

interface FieldContextValue {
  id: string
  descriptionId: string
  errorId: string
  hasDescription: boolean
  hasError: boolean
  setHasDescription: (v: boolean) => void
  setHasError: (v: boolean) => void
}

const FieldContext = React.createContext<FieldContextValue | null>(null)

/** Ids and aria attributes to spread on the control inside a Field. */
export function useField() {
  const ctx = React.useContext(FieldContext)
  if (!ctx) return null
  const describedBy = [ctx.hasDescription && ctx.descriptionId, ctx.hasError && ctx.errorId].filter(Boolean).join(' ')
  return {
    id: ctx.id,
    'aria-describedby': describedBy || undefined,
    'aria-invalid': ctx.hasError || undefined,
  }
}

export interface FieldProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Id of the control; generated if omitted. */
  id?: string
  orientation?: 'vertical' | 'horizontal'
}

/**
 * Groups a label, a control, a description and an error.
 * The first direct child element that is a form control receives id / aria-describedby / aria-invalid,
 * unless it already has them. Use `useField()` in custom controls.
 */
export const Field = React.forwardRef<HTMLDivElement, FieldProps>(function Field(
  { id: idProp, orientation = 'vertical', className, children, ...rest },
  ref,
) {
  const autoId = React.useId()
  const id = idProp ?? `mgs-field-${autoId}`
  const [hasDescription, setHasDescription] = React.useState(false)
  const [hasError, setHasError] = React.useState(false)
  const value = React.useMemo(
    () => ({
      id,
      descriptionId: `${id}-description`,
      errorId: `${id}-error`,
      hasDescription,
      hasError,
      setHasDescription,
      setHasError,
    }),
    [id, hasDescription, hasError],
  )
  return (
    <FieldContext.Provider value={value}>
      <div
        ref={ref}
        className={cn(
          'mgs-field',
          orientation === 'horizontal' && 'mgs-field--horizontal',
          hasError && 'mgs-field--invalid',
          className,
        )}
        {...rest}
      >
        {children}
      </div>
    </FieldContext.Provider>
  )
})

export const FieldLabel = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  function FieldLabel({ className, htmlFor, ...rest }, ref) {
    const ctx = React.useContext(FieldContext)
    return (
      <label
        ref={ref}
        htmlFor={htmlFor ?? ctx?.id}
        className={cn('mgs-label-text', 'mgs-field__label', className)}
        {...rest}
      />
    )
  },
)

export const FieldDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  function FieldDescription({ className, ...rest }, ref) {
    const ctx = React.useContext(FieldContext)
    React.useLayoutEffect(() => {
      ctx?.setHasDescription(true)
      return () => ctx?.setHasDescription(false)
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])
    return <p ref={ref} id={ctx?.descriptionId} className={cn('mgs-field__description', className)} {...rest} />
  },
)

export const FieldError = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  function FieldError({ className, children, ...rest }, ref) {
    const ctx = React.useContext(FieldContext)
    const show = children != null && children !== false && children !== ''
    React.useLayoutEffect(() => {
      ctx?.setHasError(show)
      return () => ctx?.setHasError(false)
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [show])
    if (!show) return null
    return (
      <p ref={ref} id={ctx?.errorId} role="alert" className={cn('mgs-field__error', className)} {...rest}>
        {children}
      </p>
    )
  },
)

/** Spreads field ids onto a single child control. */
export function FieldControl({ children }: { children: React.ReactElement<Record<string, unknown>> }) {
  const field = useField()
  if (!field) return children
  const p = children.props
  return React.cloneElement(children, {
    id: p.id ?? field.id,
    'aria-describedby': p['aria-describedby'] ?? field['aria-describedby'],
    'aria-invalid': p['aria-invalid'] ?? field['aria-invalid'],
  })
}
