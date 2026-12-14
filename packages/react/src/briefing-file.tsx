import * as React from 'react'
import { cn, nextIndex, useControllableState } from './lib/utils'
import { useSound } from './sound'

export interface BriefingTopic {
  id: string
  label: React.ReactNode
}

export interface BriefingSection {
  id: string
  label: React.ReactNode
  /** Second-level entries listed beside the section. */
  topics?: BriefingTopic[]
  disabled?: boolean
}

export interface BriefingFileProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'title' | 'onSelect' | 'defaultValue' | 'onChange'
> {
  /** Title plate (default "Briefing file"). */
  title?: React.ReactNode
  sections: BriefingSection[]
  /** Open section (controlled). */
  value?: string
  defaultValue?: string
  onValueChange?: (sectionId: string) => void
  /** A topic was chosen; sections without topics report `topicId` as undefined. */
  onSelect?: (sectionId: string, topicId?: string) => void
  /** Shows an exit button when provided. */
  onExit?: () => void
  exitLabel?: React.ReactNode
}

/**
 * Two-level briefing menu: boxed sections on the left, the open section's topics on the right.
 * Sections are tabs (Up / Down to switch), topics are buttons inside the tab panel.
 */
export const BriefingFile = React.forwardRef<HTMLDivElement, BriefingFileProps>(function BriefingFile(
  {
    title = 'Briefing file',
    sections,
    value,
    defaultValue,
    onValueChange,
    onSelect,
    onExit,
    exitLabel = 'Exit',
    className,
    ...rest
  },
  ref,
) {
  const { play } = useSound()
  const baseId = React.useId()
  const titleId = `${baseId}-title`
  const enabled = sections.filter((s) => !s.disabled)
  const [open, setOpen] = useControllableState({
    value,
    defaultValue: defaultValue ?? enabled[0]?.id ?? '',
    onChange: onValueChange,
  })
  const tabRefs = React.useRef(new Map<string, HTMLButtonElement>())
  const section = sections.find((s) => s.id === open)

  return (
    <div ref={ref} role="group" aria-labelledby={titleId} className={cn('mgs-briefing-file', className)} {...rest}>
      <h2 className="mgs-briefing-file__title" id={titleId}>
        {title}
      </h2>
      <div className="mgs-briefing-file__body">
        <div
          role="tablist"
          aria-orientation="vertical"
          aria-labelledby={titleId}
          className="mgs-briefing-file__sections"
          onKeyDown={(event) => {
            const index = enabled.findIndex((s) => s.id === open)
            const next = nextIndex(event.key, index, enabled.length, { orientation: 'vertical' })
            if (next !== -1 && enabled[next]) {
              event.preventDefault()
              play('cursor')
              setOpen(enabled[next].id)
              tabRefs.current.get(enabled[next].id)?.focus()
            }
          }}
        >
          {sections.map((s) => {
            const selected = s.id === open
            return (
              <button
                key={s.id}
                ref={(node) => {
                  if (node) tabRefs.current.set(s.id, node)
                  else tabRefs.current.delete(s.id)
                }}
                type="button"
                role="tab"
                id={`${baseId}-tab-${s.id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel`}
                tabIndex={selected ? 0 : -1}
                disabled={s.disabled}
                className={cn('mgs-briefing-file__section', selected && 'is-selected')}
                onClick={() => {
                  play('cursor')
                  setOpen(s.id)
                  if (!s.topics?.length) onSelect?.(s.id)
                }}
              >
                {s.label}
              </button>
            )
          })}
        </div>
        <div
          role="tabpanel"
          id={`${baseId}-panel`}
          aria-labelledby={section ? `${baseId}-tab-${section.id}` : undefined}
          className="mgs-briefing-file__topics"
        >
          {section?.topics?.map((topic) => (
            <button
              key={topic.id}
              type="button"
              className="mgs-briefing-file__topic"
              onClick={() => {
                play('confirm')
                onSelect?.(section.id, topic.id)
              }}
            >
              {topic.label}
            </button>
          ))}
        </div>
      </div>
      {onExit && (
        <button
          type="button"
          className="mgs-briefing-file__exit"
          onClick={() => {
            play('cancel')
            onExit()
          }}
        >
          {exitLabel}
        </button>
      )}
    </div>
  )
})
