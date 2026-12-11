import * as React from 'react'
import { cn } from './lib/utils'
import { Panel, type PanelProps } from './panel'

export type CardProps = PanelProps

export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card({ className, ...rest }, ref) {
  return <Panel ref={ref} flush className={cn('mgs-card', className)} {...rest} />
})

type DivProps = React.HTMLAttributes<HTMLDivElement>

export const CardHeader = React.forwardRef<HTMLDivElement, DivProps>(function CardHeader({ className, ...rest }, ref) {
  return <div ref={ref} className={cn('mgs-card__header', className)} {...rest} />
})

export const CardTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  function CardTitle({ className, ...rest }, ref) {
    return <h3 ref={ref} className={cn('mgs-card__title', className)} {...rest} />
  },
)

export const CardDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  function CardDescription({ className, ...rest }, ref) {
    return <p ref={ref} className={cn('mgs-card__description', className)} {...rest} />
  },
)

export const CardContent = React.forwardRef<HTMLDivElement, DivProps>(function CardContent(
  { className, ...rest },
  ref,
) {
  return <div ref={ref} className={cn('mgs-card__content', className)} {...rest} />
})

export const CardFooter = React.forwardRef<HTMLDivElement, DivProps>(function CardFooter({ className, ...rest }, ref) {
  return <div ref={ref} className={cn('mgs-card__footer', className)} {...rest} />
})
