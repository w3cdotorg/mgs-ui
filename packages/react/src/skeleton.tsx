import * as React from 'react'
import { cn } from './lib/utils'

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  width?: number | string
  height?: number | string
  /** Text-line shaped placeholder. */
  text?: boolean
}

export function Skeleton({ width, height, text, className, style, ...rest }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('mgs-skeleton', text && 'mgs-skeleton--text', className)}
      style={{ width, height, ...style }}
      {...rest}
    />
  )
}
