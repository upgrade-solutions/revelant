import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { clearAll, exportFileName, exportJson, importJson } from '../../store/storage'
import { useProfile } from '../../store/useProfile'
import { Card } from '../../ui/Card'
import { NeedHelpLink } from '../../ui/SafetyCard'
import { ClearDataButton } from './ClearDataButton'

function download(text: string, fileName: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function Settings() {
  const fileInput = useRef<HTMLInputElement>(null)
  const profile = useProfile()
  const navigate = useNavigate()
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)

  async function onImport(file: File | undefined) {
    if (!file) return
    const result = importJson(await file.text())
    if (fileInput.current) fileInput.current.value = ''
    if (result.ok) {
      setMessage({ kind: 'ok', text: 'Imported. Everything from that file is now on this device.' })
    } else {
      setMessage({ kind: 'error', text: result.message })
    }
  }

  return (
    <main className="screen stack">
      <h1>Settings</h1>

      <Card>
        <h2 className="card-title">Your data</h2>
        <p className="muted">
          Everything lives only in this browser. No accounts, no server, no analytics.
        </p>
        <div className="stack-sm">
          <button type="button" className="button button-secondary" onClick={() => download(exportJson(), exportFileName())}>
            Export a copy
          </button>
          <button type="button" className="button button-secondary" onClick={() => fileInput.current?.click()}>
            Import a Revelant export
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="visually-hidden"
            aria-label="Choose a Revelant export file"
            tabIndex={-1}
            onChange={(e) => void onImport(e.target.files?.[0])}
          />
          {message && (
            <p className={message.kind === 'ok' ? 'notice-ok' : 'notice-error'} role="status">
              {message.text}
            </p>
          )}
        </div>
      </Card>

      <Card>
        <h2 className="card-title">Results and sample people</h2>
        <div className="stack-sm">
          <Link to="/import" className="button button-secondary">
            Bring in a result from another test
          </Link>
          <Link to="/people" className="button button-secondary">
            {profile?.values.isSample ? 'Switch sample person' : 'Explore a sample person'}
          </Link>
          {profile?.values.isSample && (
            <button
              type="button"
              className="button button-ghost"
              onClick={() => {
                clearAll()
                navigate('/welcome', { replace: true })
              }}
            >
              Leave sample
            </button>
          )}
        </div>
      </Card>

      <Card>
        <h2 className="card-title">Erase everything</h2>
        <p className="muted">Removes all your answers, check-ins and plans from this device and starts over.</p>
        <ClearDataButton />
      </Card>

      <Card>
        <h2 className="card-title">Support</h2>
        <p className="muted">
          Revelant is for self-understanding and coaching, not therapy, and it isn't a crisis service.
        </p>
        <NeedHelpLink className="button button-secondary" withText />
      </Card>
    </main>
  )
}
