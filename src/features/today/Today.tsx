import { Link } from 'react-router-dom'
import { useProfile } from '../../store/useProfile'
import { products } from '../../content/copy'
import { Bloom } from '../../ui/Bloom'
import { CircleIcon, ContextIcon, CoreIcon, CourseIcon } from '../../ui/icons'

const icons = { core: <CoreIcon size={20} />, circle: <CircleIcon size={20} />, context: <ContextIcon size={20} />, course: <CourseIcon size={20} /> }
// Live one-line status per product arrives with each product's phase.
const tileStatus = { core: 'Your mix', circle: 'Your people', context: 'Your season', course: 'Your trail' }

export function Today() {
  const profile = useProfile()
  const name = profile?.values.displayName
  const date = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <main className="screen stack">
      <div>
        <h1 className="greeting">{name ? `Hi, ${name}` : 'Hi there'}</h1>
        <p className="muted small">{date}</p>
      </div>

      <div className="bloom-hero">
        <Bloom size={200} />
        <Link to="/profile" className="bloom-center" aria-label="You: open your profile">
          you
        </Link>
      </div>
      <p className="muted small center">Tap “you” to see everything Revelant knows about you.</p>

      <div className="tiles">
        {products.map((p) => (
          <Link key={p.id} to={`/${p.id}`} className="tile" style={{ background: p.tint }}>
            <span style={{ color: p.ink }}>{icons[p.id]}</span>
            <span className="tile-name">{p.name}</span>
            <span className="tile-status">{tileStatus[p.id]}</span>
          </Link>
        ))}
      </div>
    </main>
  )
}
