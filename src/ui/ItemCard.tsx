import { perform } from '../dna/runtime'
import type { ProfileItem } from '../domain/profileView'
import { ConfidenceDots, DimensionChip, SimulatedBadge, SourceBadge, TierBadge } from './Badges'

export const constructLabels: Record<string, string> = {
  extraversion: 'Extraversion',
  agreeableness: 'Agreeableness',
  conscientiousness: 'Conscientiousness',
  neuroticism: 'Neuroticism',
  openness: 'Openness',
  'intellect-imagination': 'Intellect / imagination',
  'honesty-humility': 'Honesty–humility',
  emotionality: 'Emotionality',
  'attachment-anxiety': 'Attachment anxiety',
  'attachment-avoidance': 'Attachment avoidance',
}

export function itemText(item: ProfileItem): string {
  if (item.kind === 'fact') return item.text
  const name = constructLabels[item.text] ?? item.text
  // Tier C never shows as a number (it can't be a score anyway: tier-c-never-scores).
  if (item.reflectionOnly || item.value === undefined) return name
  return `${name} (${item.frameworkLabel}): ${item.value} on a 0–100 scale`
}

/** One score or fact, with its source, tier, confidence, and keep/remove for facts. */
export function ItemCard({ item, showDimension = false, compact = false }: { item: ProfileItem; showDimension?: boolean; compact?: boolean }) {
  const canReview = item.kind === 'fact' && item.status === 'proposed' && !compact
  return (
    <article className={`item ${item.reflectionOnly ? 'item-reflection' : ''} ${compact ? 'item-compact' : ''}`}>
      <p className="item-text">{itemText(item)}</p>
      <div className="item-meta">
        {showDimension && <DimensionChip dimension={item.dimension} />}
        <SourceBadge source={item.source} />
        {item.simulated && <SimulatedBadge />}
        <TierBadge tier={item.tier} />
        <ConfidenceDots confidence={item.confidence} />
        {item.status === 'confirmed' && <span className="kept">✓ Fits</span>}
      </div>
      {canReview && (
        <div className="row">
          <button
            type="button"
            className="button button-small button-secondary"
            onClick={() => perform('confirm-fact', { actor: 'self', targetId: item.id, input: {} })}
          >
            This fits
          </button>
          <button
            type="button"
            className="button button-small button-ghost"
            onClick={() => perform('remove-fact', { actor: 'self', targetId: item.id, input: {} })}
          >
            Not quite
          </button>
        </div>
      )}
    </article>
  )
}
