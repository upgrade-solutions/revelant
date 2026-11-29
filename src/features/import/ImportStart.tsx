import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { frameworkNames, parseImportFile } from '../../content/importMapping'
import { importSamples } from '../../content/importSamples'
import { runImport, type ImportFormat } from '../../domain/imports'
import { useProfile } from '../../store/useProfile'
import { Card } from '../../ui/Card'
import { BackIcon } from '../../ui/icons'

export function ImportStart() {
  const profile = useProfile()
  const navigate = useNavigate()
  const fileInput = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  function go(file: unknown, format: ImportFormat) {
    if (!profile) return
    const parsed = parseImportFile(file)
    if (!parsed.ok) return setError(parsed.message)
    const r = runImport(profile.id, parsed.file, format)
    if (!r.ok) return setError(r.message)
    navigate(`/import/${r.resultId}`)
  }

  return (
    <main className="screen stack">
      <Link to="/profile" className="back">
        <BackIcon /> Your profile
      </Link>
      <h1>Bring in a result</h1>
      <p className="muted">
        Taken another personality test? Bring the result in and Revelant places it on your map, weighed by how
        strong the evidence behind that test is. In this prototype every import is <strong>simulated</strong>: nothing
        is checked with the test provider.
      </p>

      <Card>
        <h2 className="card-title">Try a sample</h2>
        <div className="stack-sm">
          {importSamples.map((s) => (
            <button key={s.id} type="button" className="option" onClick={() => go(s.file, 'sample')}>
              <span className="option-title">{frameworkNames[s.file.framework]}</span>
              <span className="muted small">{s.file.summary}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="card-title">From a file</h2>
        <p className="muted small">A JSON file in the Revelant import format (revelant-import/v1).</p>
        <button type="button" className="button button-secondary" onClick={() => fileInput.current?.click()}>
          Choose a file
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="visually-hidden"
          aria-label="Choose an import file"
          tabIndex={-1}
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (f) go(await f.text(), 'file')
          }}
        />
      </Card>

      {error && (
        <p className="notice-error" role="alert">
          {error}
        </p>
      )}
    </main>
  )
}
