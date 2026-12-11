import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@w3cdotorg/mgs-ui'
import * as React from 'react'
import { allDemos } from '../demos'
import type { Demo } from '../registry'
import { orderedDemos, orderedGroups } from './nav'
import { componentPath, GUIDES, navigate } from './router'

/** Ctrl/⌘+K palette: jump to any guide or component by name, group or description. */
/** Name matches first, then id / group, then description. 0 = no match. */
function score(demo: Demo, q: string): number {
  const name = demo.name.toLowerCase()
  if (name === q) return 5
  if (name.startsWith(q)) return 4
  if (name.includes(q)) return 3
  if (demo.id.includes(q) || demo.group.toLowerCase().includes(q)) return 2
  return demo.description.toLowerCase().includes(q) ? 1 : 0
}

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [query, setQuery] = React.useState('')
  React.useEffect(() => {
    if (!open) setQuery('')
  }, [open])
  const q = query.trim().toLowerCase()
  const ranked = q
    ? orderedDemos()
        .map((demo) => ({ demo, rank: score(demo, q) }))
        .filter((r) => r.rank > 0)
        .sort((a, b) => b.rank - a.rank)
        .map((r) => r.demo)
    : []
  const item = (d: Demo) => (
    <CommandItem
      key={d.id}
      value={d.name}
      keywords={[d.id, d.group, d.description]}
      onSelect={() => go(componentPath(d.id))}
    >
      <span>{d.name}</span>
      <span className="docs-palette-group mgs-muted">{d.group}</span>
    </CommandItem>
  )
  const go = (path: string) => {
    onOpenChange(false)
    navigate(path)
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="docs-palette" showClose={false}>
        <DialogTitle className="mgs-sr-only">Search the documentation</DialogTitle>
        <DialogDescription className="mgs-sr-only">
          Type to filter guides and components, use the arrow keys to move and Enter to open.
        </DialogDescription>
        <Command label="Search the documentation">
          <CommandInput
            placeholder="Search components…"
            aria-label="Search"
            onChange={(e) => setQuery(e.target.value)}
          />
          <CommandList className="docs-palette-list">
            <CommandEmpty>No result.</CommandEmpty>
            <CommandGroup heading="Guides">
              {GUIDES.map((g) => (
                <CommandItem
                  key={g.path}
                  value={g.label}
                  keywords={['guide', g.description]}
                  onSelect={() => go(g.path)}
                >
                  {g.label}
                </CommandItem>
              ))}
            </CommandGroup>
            {q
              ? ranked.length > 0 && <CommandGroup heading="Components">{ranked.map(item)}</CommandGroup>
              : orderedGroups().map((group) => (
                  <CommandGroup key={group} heading={group}>
                    {allDemos.filter((d) => d.group === group).map(item)}
                  </CommandGroup>
                ))}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
