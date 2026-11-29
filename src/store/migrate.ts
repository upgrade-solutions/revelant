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
  ["With people, you're the one", { fundamentalQuestion: 'how-do-i-relate' }],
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

function migrateRecord<R extends DnaRecord>(rec: R): R {
  const v = rec.values as Record<string, unknown>
  const needsComponent = v.component === OLD
  const needsQuestion =
    v.fundamentalQuestion === undefined && (v.dimension === 'within' || v.dimension === 'between')
  if (!needsComponent && !needsQuestion) return rec
  const p = placementFor(v)
  const next: Record<string, unknown> = { ...v }
  if (needsComponent) next.component = p.component ?? 'motivations'
  if (needsComponent && p.layer) next.layer = p.layer
  if (needsQuestion && p.fundamentalQuestion) next.fundamentalQuestion = p.fundamentalQuestion
  return { ...rec, values: next as R['values'] }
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
