import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearAll } from '../../store/storage'

/** Device-level erase, with one confirm. Returns to Welcome. */
export function ClearDataButton({ compact = false }: { compact?: boolean }) {
  const [confirming, setConfirming] = useState(false)
  const navigate = useNavigate()

  if (!confirming) {
    return (
      <button type="button" className={compact ? 'link-quiet' : 'button button-danger'} onClick={() => setConfirming(true)}>
        Clear all data
      </button>
    )
  }
  return (
    <div className="confirm" role="group" aria-label="Confirm clearing all data">
      <p>Erase everything Revelant stored on this device? This can't be undone.</p>
      <div className="row">
        <button
          type="button"
          className="button button-danger"
          onClick={() => {
            clearAll()
            navigate('/welcome', { replace: true })
          }}
        >
          Yes, erase it all
        </button>
        <button type="button" className="button button-ghost" onClick={() => setConfirming(false)}>
          Keep my data
        </button>
      </div>
    </div>
  )
}
