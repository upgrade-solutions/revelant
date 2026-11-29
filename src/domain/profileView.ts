// What "Your profile" shows: every current score and fact, placed on the grid,
// each with its own source, tier and confidence. Sources are never merged.
import { query } from '../dna/runtime'
import { frameworkNames, type Framework } from '../content/importMapping'
import type { Store } from '../store/types'
import { latestProfiledSession } from './guided'

export type Source = 'you' | 'guided' | 'imported' | 'rater'

export type ProfileItem = {
  id: string
  kind: 'score' | 'fact'
  /** Statement for a fact; construct name for a score. */
  text: string
  value?: number
  dimension: string
  layer: string
  component: string
  source: Source
  tier?: 'A' | 'B' | 'C'
  confidence?: 'low' | 'medium' | 'high'
  /** Reflection only: tier C or guided self-description. Never shown as a number. */
  reflectionOnly: boolean
  simulated: boolean
  framework?: string
  frameworkLabel?: string
  /** Facts the person can confirm or remove. */
  status?: string
  /** The fundamental question this helps answer (docs/content/aspects.md). */
  fundamentalQuestion?: string
}

const layerOfComponent: Record<string, string> = {
  state: 'state',
  dispositions: 'trait',
  'interpersonal-orientation': 'trait',
  'situational-signature': 'trait',
  motivations: 'adaptation',
  values: 'adaptation',
  cognition: 'adaptation',
  'behavioral-expression': 'adaptation',
  'roles-and-strategies': 'adaptation',
  identity: 'narrative',
  'relationship-story': 'narrative',
  'life-context-story': 'narrative',
}

export function profileItems(store: Store): ProfileItem[] {
  const results = new Map(query('external-result', undefined, store).map((r) => [r.id, r]))
  const sessions = new Map(query('guided-session', undefined, store).map((s) => [s.id, s]))
  const items: ProfileItem[] = []

  for (const f of query('profile-fact', undefined, store)) {
    const v = f.values
    if (v.status === 'removed') continue
    let simulated = false
    if (v.result) {
      const result = results.get(v.result)
      if (result?.values.status !== 'accepted') continue
      simulated = !!result.values.isSimulated
    }
    if (v.session) {
      const session = sessions.get(v.session)
      const seq = session?.values.sequence
      if (!seq || latestProfiledSession(seq, store)?.id !== session!.id) continue
    }
    items.push({
      id: f.id,
      kind: 'fact',
      text: v.statement ?? '',
      dimension: v.dimension ?? 'within',
      layer: v.layer ?? layerOfComponent[v.component ?? ''] ?? 'adaptation',
      component: v.component ?? '',
      source: v.source === 'guided' ? 'guided' : 'imported',
      tier: v.tier,
      confidence: v.confidence,
      reflectionOnly: v.tier === 'C' || v.source === 'guided',
      simulated,
      framework: v.framework,
      frameworkLabel: frameworkNames[v.framework as Framework] ?? v.framework,
      status: v.status,
      fundamentalQuestion: v.fundamentalQuestion,
    })
  }

  for (const s of query('score', undefined, store)) {
    const v = s.values
    let simulated = false
    if (v.result) {
      const result = results.get(v.result)
      if (result?.values.status !== 'accepted') continue
      simulated = !!result.values.isSimulated
    }
    const source: Source = v.source === 'self' ? 'you' : v.source === 'invited-other' ? 'rater' : 'imported'
    items.push({
      id: s.id,
      kind: 'score',
      text: v.construct ?? '',
      value: v.value,
      dimension: v.dimension ?? 'within',
      layer: v.layer ?? 'trait',
      component: v.component ?? '',
      source,
      tier: v.tier,
      confidence: undefined,
      reflectionOnly: v.tier === 'C',
      simulated: simulated || source === 'rater',
      framework: v.framework,
      frameworkLabel: frameworkNames[v.framework as Framework] ?? v.framework,
      fundamentalQuestion: v.fundamentalQuestion,
    })
  }
  return items
}
