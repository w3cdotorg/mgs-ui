import * as React from 'react'

export function CodeBlock({ code, label = 'Code example' }: { code: string; label?: string }) {
  const [copied, setCopied] = React.useState(false)
  return (
    <div className="docs-code">
      <button
        type="button"
        className="docs-code-copy"
        aria-label={copied ? 'Copied' : 'Copy code'}
        onClick={() => {
          navigator.clipboard?.writeText(code).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 1200)
          })
        }}
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
      {/* Scrollable, so it must be reachable by keyboard. */}
      <pre tabIndex={0} role="region" aria-label={label}>
        <code>{code}</code>
      </pre>
    </div>
  )
}
