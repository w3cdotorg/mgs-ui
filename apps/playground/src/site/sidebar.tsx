import * as React from 'react'
import { Input } from '@w3cdotorg/mgs-ui'
import { allDemos } from '../demos'
import { matchesQuery, orderedGroups } from './nav'
import { componentPath, GUIDES, href } from './router'

export function SidebarNav({
  currentPath,
  label,
  onNavigate,
}: {
  currentPath: string
  label: string
  onNavigate?: () => void
}) {
  const [query, setQuery] = React.useState('')
  const filterId = React.useId()
  const groups = orderedGroups()
    .map((group) => ({ group, demos: allDemos.filter((d) => d.group === group && matchesQuery(d, query)) }))
    .filter((g) => g.demos.length > 0)
  const guides = GUIDES.filter((g) => !query.trim() || g.label.toLowerCase().includes(query.trim().toLowerCase()))
  const count = groups.reduce((n, g) => n + g.demos.length, 0)

  const link = (path: string, text: string) => (
    <li key={path}>
      <a
        href={href(path)}
        aria-current={currentPath === path ? 'page' : undefined}
        data-mgs-sound="cursor"
        onClick={onNavigate}
      >
        {text}
      </a>
    </li>
  )

  return (
    <nav className="docs-nav" aria-label={label}>
      <div className="docs-nav-filter">
        <label className="mgs-sr-only" htmlFor={filterId}>
          Filter components
        </label>
        <Input
          id={filterId}
          type="search"
          placeholder="Filter…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoComplete="off"
          spellCheck={false}
        />
        <p className="mgs-sr-only" role="status">
          {query.trim() ? `${count} component${count === 1 ? '' : 's'} match` : ''}
        </p>
      </div>
      {guides.length > 0 && (
        <div className="docs-nav-group">
          <h2 className="docs-nav-title mgs-label">Guides</h2>
          <ul>{guides.map((g) => link(g.path, g.label))}</ul>
        </div>
      )}
      {groups.map(({ group, demos }) => (
        <div key={group} className="docs-nav-group">
          <h2 className="docs-nav-title mgs-label">{group}</h2>
          <ul>{demos.map((d) => link(componentPath(d.id), d.name))}</ul>
        </div>
      ))}
      {groups.length === 0 && guides.length === 0 && <p className="docs-nav-empty mgs-muted">No match.</p>}
    </nav>
  )
}
