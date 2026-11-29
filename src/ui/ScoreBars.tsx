import type { ProfileItem } from '../domain/profileView'
import { constructLabels } from './ItemCard'

/** Positions on a 0–100 scale (Tier A/B only; Tier C never gets here). */
export function ScoreBars({ scores, color, compact = false }: { scores: ProfileItem[]; color: string; compact?: boolean }) {
  if (!scores.length) return null
  return (
    <div className={`bars ${compact ? 'bars-compact' : ''}`}>
      {scores.map((s) => (
        <div key={s.id} className="bar-row">
          <span className="bar-label">{constructLabels[s.text] ?? s.text}</span>
          <span className="bar-track" role="img" aria-label={`${constructLabels[s.text] ?? s.text}: ${s.value} on a 0–100 scale`}>
            <span className="bar-fill" style={{ width: `${s.value}%`, background: color }} />
          </span>
          {!compact && <span className="bar-value">{s.value}</span>}
        </div>
      ))}
      {!compact && <p className="muted small">Positions on a 0–100 scale, not a comparison with others.</p>}
    </div>
  )
}
