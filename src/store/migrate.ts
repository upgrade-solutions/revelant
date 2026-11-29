// Re-places records written before the Core/Circle aspects existed
// (docs/content/aspects.md). The old component "motivations-values-cognition"
// split into motivations, values and cognition, and scores and facts gained a
// fundamentalQuestion. Every record came from a known template or framework,
// so the new placement can be worked out from what's stored.
import type { DnaRecord, Store } from './types'

const OLD = 'motivations-values-cognition'

type Placement = { component?: string; layer?: string; fundamentalQuestion?: string }

const byFramework: Record<string, Placement> = {
  enneagram: { component: 'motivations', fundamentalQuestion: 'what-drives-me' },
  'mbti-style': { component: 'cognition', fundamentalQuestion: 'how-do-i-see-the-world' },
  via: { component: 'dispositions', layer: 'trait', fundamentalQuestion: 'what-am-i-like' },
  cliftonstrengths: { component: 'dispositions', layer: 'trait', fundamentalQuestion: 'what-am-i-like' },
  disc: { component: 'behavioral-expression', fundamentalQuestion: 'how-do-i-communicate' },
  attachment: { fundamentalQuestion: 'how-do-i-handle-closeness' },
}

// Guided fact templates, by how their statement starts.
const byStatement: [string, Placement][] = [
  ['What matters most to you', { component: 'values', fundamentalQuestion: 'what-matters-to-me' }],
  ['Lately, feeling ', { component: 'motivations', layer: 'adaptation', fundamentalQuestion: 'what-drives-me' }],
  ['Your needs for choice', { component: 'motivations', layer: 'adaptation', fundamentalQuestion: 'what-drives-me' }],
  ['After a long day', { component: 'dispositions', layer: 'trait', fundamentalQuestion: 'what-am-i-like' }],
  ["You'd call this chapter", { fundamentalQuestion: 'who-am-i' }],
  ['When someone gets close', { fundamentalQuestion: 'how-do-i-handle-closeness' }],
  ['In a disagreement', { fundamentalQuestion: 'how-do-i-handle-conflict' }],
  ['You feel most cared for', { fundamentalQuestion: 'how-do-i-relate' }],
  ["With people, you're the one", { component: 'interpersonal-orientation', fundamentalQuestion: 'how-do-i-relate' }],
  ["You'd describe this season as", { component: 'context', fundamentalQuestion: 'what-am-i-responding-to' }],
  ['You tend to do your best when', { component: 'context', fundamentalQuestion: 'when-do-my-tendencies-shift' }],
  ['You feel ', { component: 'state', fundamentalQuestion: 'what-is-happening-now' }],
  ['Lately, life has been asking you', { component: 'context', fundamentalQuestion: 'what-am-i-responding-to' }],
]

function placementFor(values: Record<string, unknown>): Placement {
  const statement = typeof values.statement === 'string' ? values.statement : ''
  const fromStatement = byStatement.find(([prefix]) => statement.startsWith(prefix))?.[1]
  if (fromStatement) return fromStatement
  const fromFramework = byFramework[String(values.framework)]
  if (fromFramework) return fromFramework
  if (values.component === 'dispositions') return { fundamentalQuestion: 'what-am-i-like' }
  if (values.component === 'interpersonal-orientation' && values.dimension === 'between') {
    return { fundamentalQuestion: 'how-do-i-relate' }
  }
  return {}
}

// Components that no longer exist in the DNA (removed when the aspects arrived);
// records still holding them are re-placed by their template.
const LEGACY = new Set([OLD, 'relationship-story', 'situational-signature', 'life-context-story'])

function migrateRecord<R extends DnaRecord>(rec: R): R {
  const v = rec.values as Record<string, unknown>
  const p = placementFor(v)
  const isGuided = v.source === 'guided'
  // Guided answers once placed on 'state' now land on their aspect (the needs and season templates).
  const legacy = LEGACY.has(String(v.component)) || (isGuided && v.component === 'state')
  const next: Record<string, unknown> = { ...v }
  let changed = false
  if (legacy && p.component && p.component !== v.component) {
    next.component = p.component
    changed = true
  } else if (v.component === OLD) {
    next.component = 'motivations'
    changed = true
  }
  if (legacy && p.layer && p.layer !== v.layer) {
    next.layer = p.layer
    changed = true
  }
  if (v.fundamentalQuestion === undefined && p.fundamentalQuestion && v.dimension !== 'through') {
    next.fundamentalQuestion = p.fundamentalQuestion
    changed = true
  }
  return changed ? { ...rec, values: next as R['values'] } : rec
}

/** Returns the same store object when nothing needs migrating. */
export function migrateStore(store: Store): Store {
  let changed = false
  const records = { ...store.records } as Record<string, DnaRecord[] | undefined>
  for (const entity of ['score', 'insight', 'profile-fact']) {
    const list = records[entity]
    if (!list) continue
    const next = list.map(migrateRecord)
    if (next.some((r, i) => r !== list[i])) {
      records[entity] = next
      changed = true
    }
  }
  return changed ? { ...store, records: records as Store['records'] } : store
}
