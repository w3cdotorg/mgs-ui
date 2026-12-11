import type { Demo } from '../registry'
import { componentsForDemo } from './props'
import { RichText } from './rich-text'

export function PropsTables({ demo }: { demo: Demo }) {
  const docs = componentsForDemo(demo)
  const withProps = docs.filter((d) => d.doc.props.length > 0)
  const bare = docs.filter((d) => d.doc.props.length === 0)
  if (docs.length === 0) return null
  return (
    <section className="docs-section" aria-labelledby="props-heading">
      <h2 id="props-heading" className="docs-h2 mgs-display">
        Props
      </h2>
      <p className="docs-note mgs-dim">
        Generated from the TypeScript sources. Components also accept the native attributes of the element they render.
      </p>
      {withProps.map(({ name, doc }) => (
        <div key={name} className="docs-props">
          <h3 className="docs-h3">
            <code>{name}</code>
          </h3>
          {doc.description && (
            <p className="docs-note mgs-dim">
              <RichText text={doc.description} />
            </p>
          )}
          <div className="docs-table-wrap" tabIndex={0} role="region" aria-label={`${name} props`}>
            <table className="docs-table">
              <thead>
                <tr>
                  <th scope="col">Prop</th>
                  <th scope="col">Type</th>
                  <th scope="col">Default</th>
                  <th scope="col">Description</th>
                </tr>
              </thead>
              <tbody>
                {doc.props.map((p) => (
                  <tr key={p.name}>
                    <th scope="row">
                      <code>{p.name}</code>
                      {!p.optional && <span className="docs-required"> required</span>}
                    </th>
                    <td>
                      <code className="docs-type">{p.type}</code>
                    </td>
                    <td>{p.default ? <code>{p.default}</code> : <span className="mgs-muted">–</span>}</td>
                    <td>{p.description ? <RichText text={p.description} /> : <span className="mgs-muted">–</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      {bare.length > 0 && (
        <p className="docs-note mgs-dim">
          No props of their own (native attributes only):{' '}
          {bare.map(({ name }, i) => (
            <span key={name}>
              {i > 0 && ', '}
              <code>{name}</code>
            </span>
          ))}
          .
        </p>
      )}
    </section>
  )
}
