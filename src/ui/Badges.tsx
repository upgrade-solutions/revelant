import type { Source } from '../domain/profileView'

const sourceLabels: Record<Source, string> = { you: 'You', guided: 'Guided', imported: 'Imported', rater: 'Simulated rater' }

export function SourceBadge({ source }: { source: Source }) {
  return <span className={`badge badge-${source}`}>{sourceLabels[source]}</span>
}

export function TierBadge({ tier }: { tier?: 'A' | 'B' | 'C' }) {
  if (!tier) return null
  return (
    <span className={`badge badge-tier-${tier}`} title={tierTitles[tier]}>
      {tier === 'C' ? 'Tier C · reflection' : `Tier ${tier}`}
    </span>
  )
}

const tierTitles = {
  A: 'Well-replicated evidence; suitable for measurement.',
  B: 'Supported, but narrower evidence.',
  C: 'Popular, with limited or disputed evidence. Used only as language for reflection.',
}

export function SimulatedBadge({ label = 'Simulated' }: { label?: string }) {
  return <span className="badge badge-simulated">{label}</span>
}

export function ConfidenceDots({ confidence }: { confidence?: 'low' | 'medium' | 'high' }) {
  if (!confidence) return null
  const n = confidence === 'low' ? 1 : confidence === 'medium' ? 2 : 3
  return (
    <span className="confidence" aria-label={`Confidence: ${confidence}`} title={`Confidence: ${confidence}`}>
      {[1, 2, 3].map((i) => (
        <span key={i} className={i <= n ? 'dot dot-on' : 'dot'} aria-hidden />
      ))}
    </span>
  )
}

export const dimensionWords: Record<string, string> = {
  within: 'Within',
  between: 'Between',
  around: 'Around',
  through: 'Through',
}

export function DimensionChip({ dimension }: { dimension: string }) {
  return <span className={`chip-dim chip-${dimension}`}>{dimensionWords[dimension] ?? dimension}</span>
}
