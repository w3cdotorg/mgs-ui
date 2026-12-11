import { allDemos } from '../demos'
import { GROUP_ORDER, type Demo } from '../registry'

/** Registry groups in display order; groups missing from GROUP_ORDER come last. */
export function orderedGroups(): string[] {
  const known: string[] = [...GROUP_ORDER]
  const extra = allDemos.map((d) => d.group as string).filter((g) => !known.includes(g))
  return [...known, ...Array.from(new Set(extra))].filter((g) => allDemos.some((d) => d.group === g))
}

/** Every demo, ordered as in the sidebar (used for prev / next links). */
export function orderedDemos(): Demo[] {
  return orderedGroups().flatMap((group) => allDemos.filter((d) => d.group === group))
}

export function matchesQuery(demo: Demo, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return [demo.name, demo.id, demo.group, demo.description].some((s) => s.toLowerCase().includes(q))
}
