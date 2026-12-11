import * as React from 'react'
import { cn } from './lib/utils'

export interface EquipInfoProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** Small tab on the top-left corner: "Equip", "Weapon"... */
  caption?: React.ReactNode
  /** Item name, shown between double angle brackets. */
  title: React.ReactNode
  /** Wrap the title in 《 》 (default true). */
  brackets?: boolean
  /** Description lines. */
  children?: React.ReactNode
}

/** Item / weapon info box: caption tab, bracketed name and description lines. */
export const EquipInfo = React.forwardRef<HTMLElement, EquipInfoProps>(function EquipInfo(
  { caption = 'Equip', title, brackets = true, className, children, ...rest },
  ref,
) {
  const titleId = React.useId()
  return (
    <section ref={ref} className={cn('mgs-equip-info', className)} aria-labelledby={titleId} {...rest}>
      {caption != null && <div className="mgs-equip-info__caption">{caption}</div>}
      <div className="mgs-equip-info__box">
        <h4 className="mgs-equip-info__title" id={titleId}>
          {brackets && <span aria-hidden="true">《</span>}
          {title}
          {brackets && <span aria-hidden="true">》</span>}
        </h4>
        {children != null && <div className="mgs-equip-info__body">{children}</div>}
      </div>
    </section>
  )
})
