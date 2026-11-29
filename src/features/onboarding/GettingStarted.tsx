import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { perform } from '../../dna/runtime'
import { useProfile } from '../../store/useProfile'
import { notCrisisService, notice } from '../../content/copy'
import { Bloom } from '../../ui/Bloom'
import { NeedHelpLink } from '../../ui/SafetyCard'
import { ClearDataButton } from '../settings/ClearDataButton'

export function GettingStarted() {
  const existing = useProfile()
  const navigate = useNavigate()
  const [name, setName] = useState(existing?.values.displayName ?? '')
  const [adult, setAdult] = useState(false)
  const [acknowledged, setAcknowledged] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Both boxes are required. DNA can't compare booleans yet, so the UI enforces this (dna/README.md).
  const ready = adult && acknowledged

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!ready) return
    let profileId = existing?.id
    if (!profileId) {
      const created = perform('create-profile', {
        actor: 'self',
        input: { ...(name.trim() ? { displayName: name.trim() } : {}), startedAt: new Date().toISOString() },
      })
      if (!created.ok) return setError(created.refusal.message)
      profileId = created.record.id
    }
    const done = perform('finish-onboarding', {
      actor: 'self',
      targetId: profileId,
      input: { ageConfirmed: true, noticeAcknowledged: true },
    })
    if (!done.ok) return setError(done.refusal.message)
    navigate('/today', { replace: true })
  }

  return (
    <main className="screen">
      <form className="stack" onSubmit={submit}>
        <Bloom size={48} />
        <h1>Getting started</h1>

        <label className="field">
          <span className="field-label">What should we call you? (optional)</span>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="given-name"
            disabled={!!existing}
          />
        </label>

        <label className="check">
          <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
          <span>I'm 18 or older.</span>
        </label>
        <label className="check">
          <input type="checkbox" checked={acknowledged} onChange={(e) => setAcknowledged(e.target.checked)} />
          <span>{notice}</span>
        </label>

        <p className="muted small">{notCrisisService}</p>

        {error && (
          <p className="notice-error" role="alert">
            {error}
          </p>
        )}

        <button className="button button-primary" type="submit" disabled={!ready}>
          Finish
        </button>
        <div className="row-between">
          <NeedHelpLink />
          <ClearDataButton compact />
        </div>
      </form>
    </main>
  )
}
