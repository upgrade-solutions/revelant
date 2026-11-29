import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { profileItems, type ProfileItem } from '../../domain/profileView'
import { useStore } from '../../store/useStore'
import { BackIcon } from '../../ui/icons'
import { ItemCard } from '../../ui/ItemCard'

const rows = [
  { id: 'within', label: 'Within', product: 'core', color: 'var(--core-ink)' },
  { id: 'between', label: 'Between', product: 'circle', color: 'var(--circle-ink)' },
  { id: 'around', label: 'Around', product: 'context', color: 'var(--context-ink)' },
] as const
const columns = [
  { id: 'state', label: 'Now' },
  { id: 'trait', label: 'Generally' },
  { id: 'adaptation', label: 'Wants & strategies' },
  { id: 'narrative', label: 'Story' },
] as const

/** Everything known about the person, placed on the grid. Sources sit side by side, never merged. */
export function Profile() {
  const store = useStore()
  const items = useMemo(() => profileItems(store), [store])
  const at = (dimension: string, layer: string) => items.filter((i) => i.dimension === dimension && i.layer === layer)
  const through = items.filter((i) => i.dimension === 'through')

  return (
    <main className="screen stack">
      <Link to="/today" className="back">
        <BackIcon /> Today
      </Link>
      <h1>Your profile</h1>
      <p className="muted">
        Everything Revelant knows about you, placed on one map. Each source keeps its own label, side by side.
      </p>
      <Link to="/import" className="button button-secondary">
        Bring in a result from another test
      </Link>

      {rows.map((r) => (
        <section key={r.id} className="grid-section" aria-labelledby={`row-${r.id}`}>
          <h2 id={`row-${r.id}`} className="grid-rowhead" style={{ color: r.color }}>
            {r.label}
          </h2>
          <div className="grid-cells">
            {columns.map((c) => (
              <Cell key={c.id} label={c.label} items={at(r.id, c.id)} invite={`/${r.product}`} />
            ))}
          </div>
        </section>
      ))}

      <section className="through-strip stack-sm" aria-labelledby="row-through">
        <h2 id="row-through" className="grid-rowhead" style={{ color: 'var(--course-ink)' }}>
          Through
        </h2>
        {through.length ? (
          through.map((i) => <ItemCard key={i.id} item={i} compact />)
        ) : (
          <p className="muted small">
            Your path over time. <Link to="/course">Answer a few questions in Course</Link> to start it.
          </p>
        )}
      </section>
    </main>
  )
}

function Cell({ label, items, invite }: { label: string; items: ProfileItem[]; invite: string }) {
  return (
    <div className="grid-cell">
      <p className="grid-cell-label">{label}</p>
      {items.length ? (
        <div className="stack-xs">
          {items.map((i) => (
            <ItemCard key={i.id} item={i} compact />
          ))}
        </div>
      ) : (
        <Link to={invite} className="grid-empty">
          Nothing yet
        </Link>
      )}
    </div>
  )
}
