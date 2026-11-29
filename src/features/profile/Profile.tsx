import { Link } from 'react-router-dom'
import { BackIcon } from '../../ui/icons'

const rows = [
  { id: 'within', label: 'Within', product: 'Core', color: 'var(--core-ink)' },
  { id: 'between', label: 'Between', product: 'Circle', color: 'var(--circle-ink)' },
  { id: 'around', label: 'Around', product: 'Context', color: 'var(--context-ink)' },
] as const
const columns = [
  { id: 'state', label: 'Now' },
  { id: 'trait', label: 'Generally' },
  { id: 'adaptation', label: 'Wants & strategies' },
  { id: 'narrative', label: 'Story' },
] as const

/** Everything known about the person, placed on the grid. Empty until Phases 1–3 add content. */
export function Profile() {
  return (
    <main className="screen stack">
      <Link to="/today" className="back">
        <BackIcon /> Today
      </Link>
      <h1>Your profile</h1>
      <p className="muted">
        Everything Revelant knows about you, placed on one map. Each source keeps its own label, side by side.
      </p>

      <div className="grid" role="table" aria-label="Your profile grid">
        <div role="row" className="grid-row grid-head">
          <span role="columnheader" />
          {columns.map((c) => (
            <span role="columnheader" key={c.id}>
              {c.label}
            </span>
          ))}
        </div>
        {rows.map((r) => (
          <div role="row" className="grid-row" key={r.id}>
            <span role="rowheader" className="grid-rowhead" style={{ color: r.color }}>
              {r.label}
            </span>
            {columns.map((c) => (
              <span role="cell" key={c.id} className="grid-cell">
                <span className="visually-hidden">
                  {r.label}, {c.label}:{' '}
                </span>
                Nothing yet
              </span>
            ))}
          </div>
        ))}
      </div>

      <section className="through-strip">
        <p className="eyebrow" style={{ color: 'var(--course-ink)' }}>
          Through
        </p>
        <p className="muted small">Your path over time shows up here as you check in and climb.</p>
      </section>
    </main>
  )
}
