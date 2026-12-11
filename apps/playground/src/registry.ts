import type * as React from 'react'

export type DemoGroup =
  | 'Foundations'
  | 'Forms'
  | 'Overlays'
  | 'Menus'
  | 'Navigation'
  | 'Data'
  | 'Feedback'
  | 'Tactical'

export interface Demo {
  /** URL slug, e.g. "button". */
  id: string
  name: string
  group: DemoGroup
  description: string
  /** Live example. */
  render: () => React.ReactNode
  /** Copy-pasteable usage snippet shown under the example. */
  code: string
}

export const GROUP_ORDER: DemoGroup[] = [
  'Foundations',
  'Tactical',
  'Forms',
  'Overlays',
  'Menus',
  'Navigation',
  'Data',
  'Feedback',
]
