import * as React from 'react'
import { cn, nextIndex, useControllableState } from './lib/utils'
import { useSound } from './sound'

export interface SaveData {
  id: string
  /** Slot number shown as "01". */
  slot: number
  location?: React.ReactNode
  /** Play time, e.g. "03:42:17". */
  playTime?: string
  date?: string
  difficulty?: string
  /** Empty slot ("NO DATA"). */
  empty?: boolean
}

export interface SaveSlotProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  data: SaveData
  selected?: boolean
}

/** One save-file row. */
export const SaveSlot = React.forwardRef<HTMLDivElement, SaveSlotProps>(function SaveSlot(
  { data, selected, className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn('mgs-save-slot', selected && 'is-selected', data.empty && 'is-empty', className)}
      {...rest}
    >
      <span className="mgs-save-slot__num">{String(data.slot).padStart(2, '0')}</span>
      {data.empty ? (
        <span className="mgs-save-slot__empty">No data</span>
      ) : (
        <div className="mgs-save-slot__info">
          <span className="mgs-save-slot__location">{data.location}</span>
          <span className="mgs-save-slot__details">
            {data.playTime && <span className="mgs-save-slot__time">{data.playTime}</span>}
            {data.date && <span className="mgs-save-slot__date">{data.date}</span>}
            {data.difficulty && <span className="mgs-save-slot__difficulty">{data.difficulty}</span>}
          </span>
        </div>
      )}
    </div>
  )
})

export interface SaveListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect' | 'defaultValue'> {
  saves: SaveData[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** Enter / double-click on a slot. */
  onConfirm?: (save: SaveData) => void
  label?: string
}

/** Selectable list of save slots with roving focus; plays 'save' on confirm. */
export function SaveList({
  saves,
  value,
  defaultValue,
  onValueChange,
  onConfirm,
  label = 'Save data',
  className,
  ...rest
}: SaveListProps) {
  const { play } = useSound()
  const [selected, setSelected] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? saves[0]?.id ?? '',
    onChange: onValueChange,
  })
  const index = Math.max(
    0,
    saves.findIndex((s) => s.id === selected),
  )
  const refs = React.useRef<Array<HTMLDivElement | null>>([])

  const confirm = (s: SaveData) => {
    play('save')
    onConfirm?.(s)
  }

  return (
    <div
      role="listbox"
      aria-label={label}
      tabIndex={-1}
      className={cn('mgs-save-list', className)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          if (saves[index]) confirm(saves[index])
          return
        }
        const n = nextIndex(e.key, index, saves.length)
        if (n >= 0) {
          e.preventDefault()
          setSelected(saves[n].id)
          play('cursor')
          refs.current[n]?.focus()
        }
      }}
      {...rest}
    >
      {saves.map((s, i) => (
        <SaveSlot
          key={s.id}
          ref={(el) => {
            refs.current[i] = el
          }}
          data={s}
          role="option"
          aria-selected={i === index}
          tabIndex={i === index ? 0 : -1}
          selected={i === index}
          data-mgs-sound="cursor"
          onClick={() => setSelected(s.id)}
          onDoubleClick={() => confirm(s)}
        />
      ))}
    </div>
  )
}
