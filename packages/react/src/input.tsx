import * as React from 'react'
import { cn } from './lib/utils'
import { useField } from './field'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Error styling (also sets aria-invalid). */
  invalid?: boolean
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(
  { invalid, className, type = 'text', ...rest },
  ref,
) {
  const field = useField()
  return (
    <input
      ref={ref}
      type={type}
      id={rest.id ?? field?.id}
      aria-describedby={rest['aria-describedby'] ?? field?.['aria-describedby']}
      aria-invalid={invalid || rest['aria-invalid'] || field?.['aria-invalid'] || undefined}
      className={cn('mgs-input', invalid && 'mgs-input--invalid', className)}
      {...rest}
    />
  )
})

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { invalid, className, rows = 4, ...rest },
  ref,
) {
  const field = useField()
  return (
    <textarea
      ref={ref}
      rows={rows}
      id={rest.id ?? field?.id}
      aria-describedby={rest['aria-describedby'] ?? field?.['aria-describedby']}
      aria-invalid={invalid || rest['aria-invalid'] || field?.['aria-invalid'] || undefined}
      className={cn('mgs-input', 'mgs-textarea', invalid && 'mgs-input--invalid', className)}
      {...rest}
    />
  )
})

export const InputGroup = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  function InputGroup({ className, ...rest }, ref) {
    return <div ref={ref} className={cn('mgs-input-group', className)} {...rest} />
  },
)

export const InputGroupAddon = React.forwardRef<HTMLSpanElement, React.HTMLAttributes<HTMLSpanElement>>(
  function InputGroupAddon({ className, ...rest }, ref) {
    return <span ref={ref} className={cn('mgs-input-group__addon', className)} {...rest} />
  },
)
