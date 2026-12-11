import * as React from 'react'

/** Page heading. Receives focus after each navigation (see App). */
export function PageTitle({ eyebrow, children }: { eyebrow?: React.ReactNode; children: React.ReactNode }) {
  return (
    <header className="docs-page-header">
      {eyebrow != null && <p className="docs-eyebrow mgs-label">{eyebrow}</p>}
      <h1 className="docs-page-title mgs-display" tabIndex={-1} data-page-title>
        {children}
      </h1>
    </header>
  )
}
