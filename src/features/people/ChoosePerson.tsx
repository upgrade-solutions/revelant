import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loadPerson, people } from '../../domain/people'
import { useProfile } from '../../store/useProfile'
import { BackIcon } from '../../ui/icons'

/** Load a person fixture: their records are replayed through the DNA runtime. */
export function ChoosePerson() {
  const navigate = useNavigate()
  const profile = useProfile()
  const [error, setError] = useState<string | null>(null)
  const started = profile?.values.status === 'active'

  return (
    <main className="screen stack">
      <Link to={started ? '/settings' : '/welcome'} className="back">
        <BackIcon /> Back
      </Link>
      <h1>Explore a sample person</h1>
      <p className="muted">
        Sample people are loaded step by step through the same actions the app uses. Everything they bring is
        labeled <strong>Sample</strong> and <strong>Simulated</strong>.
        {started && ' Loading one replaces what’s on this device.'}
      </p>
      <div className="stack-sm">
        {people.map((p) => (
          <button
            key={p.id}
            type="button"
            className="option"
            onClick={() => {
              const r = loadPerson(p)
              if (!r.ok) return setError(r.message)
              navigate('/today', { replace: true })
            }}
          >
            <span className="option-title">{p.displayName}</span>
            <span className="muted small">{p.about}</span>
          </button>
        ))}
      </div>
      {error && (
        <p className="notice-error" role="alert">
          {error}
        </p>
      )}
    </main>
  )
}
