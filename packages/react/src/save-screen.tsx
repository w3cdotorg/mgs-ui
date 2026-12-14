import * as React from 'react'
import { cn, nextIndex, useControllableState } from './lib/utils'
import { useSound } from './sound'

export interface StatusPillProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Pulse while something is in progress. */
  busy?: boolean
}

/** Small lit plate for a progress message such as "Saving...". Announced politely. */
export const StatusPill = React.forwardRef<HTMLDivElement, StatusPillProps>(function StatusPill(
  { busy, className, ...rest },
  ref,
) {
  return <div ref={ref} role="status" className={cn('mgs-status-pill', busy && 'is-busy', className)} {...rest} />
})

export interface SaveStorage {
  id: string
  label: React.ReactNode
  disabled?: boolean
}

export interface SaveScreenProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'onChange'> {
  /** Screen title (default "Save data"). */
  title?: React.ReactNode
  /** Line above the storage choice (default "Select storage"). */
  prompt?: React.ReactNode
  /** Storage devices to choose from. Omit to hide the choice. */
  storages?: SaveStorage[]
  storage?: string
  defaultStorage?: string
  onStorageChange?: (id: string) => void
  /** Progress message shown in a lit plate under the file frame. */
  status?: React.ReactNode
  /** True while the status describes work in progress. */
  busy?: boolean
  /** The file frame content: a `SaveList`, or a line such as "New file [need 1 block]". */
  children?: React.ReactNode
}

/**
 * Save / load screen: a title with its bracket line, a storage choice, a framed file area and a
 * status plate.
 */
export const SaveScreen = React.forwardRef<HTMLDivElement, SaveScreenProps>(function SaveScreen(
  {
    title = 'Save data',
    prompt = 'Select storage',
    storages,
    storage,
    defaultStorage,
    onStorageChange,
    status,
    busy,
    className,
    children,
    ...rest
  },
  ref,
) {
  const { play } = useSound()
  const titleId = React.useId()
  const promptId = React.useId()
  const [current, setCurrent] = useControllableState({
    value: storage,
    defaultValue: defaultStorage ?? storages?.find((s) => !s.disabled)?.id ?? '',
    onChange: onStorageChange,
  })
  const refs = React.useRef(new Map<string, HTMLButtonElement>())
  const enabled = (storages ?? []).filter((s) => !s.disabled)

  return (
    <div ref={ref} role="group" aria-labelledby={titleId} className={cn('mgs-save-screen', className)} {...rest}>
      <h2 className="mgs-save-screen__title" id={titleId}>
        <span>{title}</span>
      </h2>
      {storages && storages.length > 0 && (
        <div className="mgs-save-screen__storage">
          <div className="mgs-save-screen__prompt" id={promptId}>
            {prompt}
          </div>
          <div
            role="radiogroup"
            aria-labelledby={promptId}
            className="mgs-save-screen__storages"
            onKeyDown={(event) => {
              const index = enabled.findIndex((s) => s.id === current)
              const next = nextIndex(event.key, index, enabled.length, { orientation: 'both' })
              if (next !== -1 && enabled[next]) {
                event.preventDefault()
                play('cursor')
                setCurrent(enabled[next].id)
                refs.current.get(enabled[next].id)?.focus()
              }
            }}
          >
            {storages.map((s) => {
              const checked = s.id === current
              return (
                <button
                  key={s.id}
                  ref={(node) => {
                    if (node) refs.current.set(s.id, node)
                    else refs.current.delete(s.id)
                  }}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  tabIndex={checked ? 0 : -1}
                  disabled={s.disabled}
                  className={cn('mgs-save-screen__storage-option', checked && 'is-checked')}
                  onClick={() => {
                    play('cursor')
                    setCurrent(s.id)
                  }}
                >
                  {s.label}
                </button>
              )
            })}
          </div>
        </div>
      )}
      {children != null && <div className="mgs-save-screen__file">{children}</div>}
      {status != null && (
        <StatusPill className="mgs-save-screen__status" busy={busy}>
          {status}
        </StatusPill>
      )}
    </div>
  )
})
