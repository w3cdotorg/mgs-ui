import * as React from 'react'
import { cn } from './lib/utils'

type Status = 'idle' | 'loading' | 'loaded' | 'error'
const AvatarContext = React.createContext<{ status: Status; setStatus: (s: Status) => void } | null>(null)

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: 'sm' | 'md' | 'lg'
  /** Square codec-portrait frame instead of the default frame. */
  shape?: 'square' | 'portrait'
}

export const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { size = 'md', shape = 'square', className, ...rest },
  ref,
) {
  const [status, setStatus] = React.useState<Status>('idle')
  return (
    <AvatarContext.Provider value={{ status, setStatus }}>
      <span
        ref={ref}
        className={cn('mgs-avatar', `mgs-avatar--${size}`, `mgs-avatar--${shape}`, className)}
        {...rest}
      />
    </AvatarContext.Provider>
  )
})

export interface AvatarImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {}

export function AvatarImage({ className, src, onLoad, onError, ...rest }: AvatarImageProps) {
  const ctx = React.useContext(AvatarContext)
  React.useLayoutEffect(() => {
    ctx?.setStatus(src ? 'loading' : 'error')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src])
  if (!src || ctx?.status === 'error') return null
  return (
    <img
      className={cn('mgs-avatar__image', ctx?.status !== 'loaded' && 'mgs-avatar__image--loading', className)}
      src={src}
      onLoad={(e) => {
        ctx?.setStatus('loaded')
        onLoad?.(e)
      }}
      onError={(e) => {
        ctx?.setStatus('error')
        onError?.(e)
      }}
      {...rest}
    />
  )
}

export function AvatarFallback({ className, ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
  const ctx = React.useContext(AvatarContext)
  if (ctx?.status === 'loaded') return null
  return <span className={cn('mgs-avatar__fallback', className)} {...rest} />
}
