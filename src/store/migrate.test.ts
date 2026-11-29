import { STORAGE_KEY, emptyStore, load } from './storage'
import type { DnaRecord, Store } from './types'

const rec = (entity: string, values: Record<string, unknown>): DnaRecord =>
  ({ id: crypto.randomUUID(), entity, values, createdAt: 'x', updatedAt: 'x', version: 1 }) as unknown as DnaRecord

it('re-places records saved under the old motivations-values-cognition component', () => {
  const old: Store = {
    ...emptyStore(),
    records: {
      'profile-fact': [
        rec('profile-fact', { statement: 'Enneagram type 5w4 (imported).', framework: 'enneagram', dimension: 'within', layer: 'adaptation', component: 'motivations-values-cognition', status: 'proposed' }),
        rec('profile-fact', { statement: 'Your top talent themes (imported): Relator.', framework: 'cliftonstrengths', dimension: 'within', layer: 'adaptation', component: 'motivations-values-cognition', status: 'proposed' }),
        rec('profile-fact', { statement: 'What matters most to you right now: fairness.', framework: 'Revelant guided reflection', dimension: 'within', layer: 'adaptation', component: 'motivations-values-cognition', status: 'proposed' }),
        rec('profile-fact', { statement: 'In a disagreement, your first move is to go quiet.', dimension: 'between', layer: 'adaptation', component: 'interpersonal-orientation', status: 'proposed' }),
        rec('profile-fact', { statement: "With people, you're the one who listens.", source: 'guided', dimension: 'between', layer: 'narrative', component: 'relationship-story', status: 'proposed' }),
        rec('profile-fact', { statement: "You tend to do your best when there's ideas to dig into, and find it harder when there's hidden agendas.", source: 'guided', dimension: 'around', layer: 'trait', component: 'situational-signature', status: 'proposed' }),
        rec('profile-fact', { statement: 'You feel low on rest this season.', source: 'guided', dimension: 'around', layer: 'state', component: 'state', status: 'proposed' }),
        rec('profile-fact', { statement: 'Lately, feeling capable is the need that feels least met.', source: 'guided', dimension: 'within', layer: 'state', component: 'state', status: 'proposed' }),
      ],
    } as Store['records'],
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(old))
  const facts = load().records['profile-fact']!.map((f) => f.values)
  expect(facts.map((f) => [f.component, f.layer, f.fundamentalQuestion])).toEqual([
    ['motivations', 'adaptation', 'what-drives-me'],
    ['dispositions', 'trait', 'what-am-i-like'],
    ['values', 'adaptation', 'what-matters-to-me'],
    ['interpersonal-orientation', 'adaptation', 'how-do-i-handle-conflict'],
    ['interpersonal-orientation', 'narrative', 'how-do-i-relate'],
    ['context', 'trait', 'when-do-my-tendencies-shift'],
    ['state', 'state', 'what-is-happening-now'],
    ['motivations', 'adaptation', 'what-drives-me'],
  ])
})
