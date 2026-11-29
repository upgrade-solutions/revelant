import { useMemo } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { perform } from '../../dna/runtime'
import { frameworkNames } from '../../content/importMapping'
import { importContents } from '../../domain/imports'
import type { ProfileItem } from '../../domain/profileView'
import { useStore } from '../../store/useStore'
import { ConfidenceDots, DimensionChip, SimulatedBadge, TierBadge } from '../../ui/Badges'
import { itemText } from '../../ui/ItemCard'

export function ImportReview() {
  const { resultId = '' } = useParams()
  const store = useStore()
  const navigate = useNavigate()
  const result = store.records['external-result']?.find((r) => r.id === resultId)
  const rows = useMemo<ProfileItem[]>(() => {
    const { scores, facts } = importContents(resultId, store)
    const fw = result?.values.framework ?? 'other'
    return [
      ...scores.map((s): ProfileItem => ({
        id: s.id, kind: 'score', text: s.values.construct ?? '', value: s.values.value,
        dimension: s.values.dimension ?? 'within', layer: s.values.layer ?? '', component: s.values.component ?? '',
        source: 'imported', tier: s.values.tier, reflectionOnly: s.values.tier === 'C', simulated: true,
        framework: fw, frameworkLabel: frameworkNames[fw],
      })),
      ...facts.map((f): ProfileItem => ({
        id: f.id, kind: 'fact', text: f.values.statement ?? '',
        dimension: f.values.dimension ?? 'within', layer: f.values.layer ?? '', component: f.values.component ?? '',
        source: 'imported', tier: f.values.tier, confidence: f.values.confidence,
        reflectionOnly: f.values.tier === 'C', simulated: true, framework: fw, frameworkLabel: frameworkNames[fw],
      })),
    ]
  }, [resultId, store, result])

  if (!result) return <Navigate to="/import" replace />
  const v = result.values
  const pending = v.status === 'mapped'

  const act = (action: 'accept-import' | 'discard-import') => {
    perform(action, { actor: 'self', targetId: result.id, input: {} })
    navigate('/profile')
  }

  return (
    <main className="screen stack">
      <Link to="/import" className="back">
        ‹ Import
      </Link>
      <div className="row">
        <SimulatedBadge />
        <span className="muted small">{frameworkNames[v.framework ?? 'other']}</span>
      </div>
      <h1>Here’s where this lands on your map</h1>
      <p className="muted">{v.summary}</p>

      <div className="stack-sm">
        {rows.map((item) => (
          <article key={item.id} className={`item ${item.reflectionOnly ? 'item-reflection' : ''}`}>
            <p className="item-text">{itemText(item)}</p>
            <div className="item-meta">
              <DimensionChip dimension={item.dimension} />
              <TierBadge tier={item.tier} />
              <ConfidenceDots confidence={item.confidence} />
            </div>
          </article>
        ))}
      </div>

      <p className="muted small">Simulated import: nothing was checked with {v.providerName ?? 'the provider'}.</p>
      {pending ? (
        <div className="stack-sm">
          <button type="button" className="button button-primary" onClick={() => act('accept-import')}>
            Add to my profile
          </button>
          <button type="button" className="button button-ghost" onClick={() => act('discard-import')}>
            Discard
          </button>
        </div>
      ) : (
        <p className="muted small">
          {v.status === 'accepted' ? 'This is on your profile.' : 'You discarded this import.'}
        </p>
      )}
    </main>
  )
}
