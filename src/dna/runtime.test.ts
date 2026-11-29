import { behaviour, getAction, getEntity, stateAttribute } from './load'
import { available, perform, query, workflowState } from './runtime'
import type { DnaField } from './schema'
import type { ActionId, ActionInputs, EntityId, PolicyId, RoleId } from './generated'
import { load, save } from '../store/storage'
import type { DnaRecord } from '../store/types'

const NOW = '2026-11-29T12:00:00.000Z'

/** Put a record straight into the store (test setup only; the app always uses perform). */
function seed(entity: EntityId, values: Record<string, unknown> = {}): DnaRecord {
  const e = getEntity(entity)!
  const state = stateAttribute(e)
  const rec: DnaRecord = {
    id: crypto.randomUUID(),
    entity,
    values: { ...(state ? { [state.name]: state.initial } : {}), ...values } as DnaRecord['values'],
    createdAt: NOW,
    updatedAt: NOW,
    version: 1,
  }
  const store = load()
  save({ ...store, records: { ...store.records, [entity]: [...(store.records[entity] ?? []), rec] } })
  return rec
}

/** A valid value for one input field. References get a freshly seeded record. */
function sampleValue(f: DnaField): unknown {
  const one = (): unknown => {
    switch (f.type) {
      case 'string':
        return 'something'
      case 'boolean':
        return true
      case 'integer':
        return 3
      case 'number':
        return 50
      case 'datetime':
        return NOW
      case 'enum':
        return f.values![0]
      case 'reference':
        return seed(f.entity as EntityId).id
    }
  }
  return f.many ? [one()] : one()
}

/** Every input field filled with something valid (optional ones too). */
function sampleInput(actionId: string, overrides: Record<string, unknown> = {}): Record<string, unknown> {
  const action = getAction(actionId)!
  const input: Record<string, unknown> = {}
  for (const f of action.input ?? []) input[f.name] = sampleValue(f)
  for (const [k, v] of Object.entries(overrides)) {
    if (v === undefined) delete input[k]
    else input[k] = v
  }
  return input
}

/** Loose call for table-driven tests, where the action id isn't a literal. */
function run(actionId: string, opts: { actor: RoleId; targetId?: string; input: Record<string, unknown> }) {
  return perform(actionId as ActionId, opts as { actor: RoleId; targetId?: string; input: ActionInputs[ActionId] })
}

function firstActor(actionId: string): RoleId {
  return (getAction(actionId)!.actors?.[0] ?? 'self') as RoleId
}

function activeProfile(): DnaRecord {
  const created = perform('create-profile', { actor: 'self', input: { displayName: 'Ada' } })
  if (!created.ok) throw new Error(created.refusal.message)
  const done = perform('finish-onboarding', {
    actor: 'self',
    targetId: created.record.id,
    input: { ageConfirmed: true, noticeAcknowledged: true },
  })
  if (!done.ok) throw new Error(done.refusal.message)
  return done.record
}

describe('perform: basics', () => {
  it('refuses an unknown action', () => {
    const r = run('fly-to-the-moon', { actor: 'self', input: {} })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.refusal.kind).toBe('unknown-action')
  })

  it('refuses an actor the action does not list', () => {
    const profile = activeProfile()
    const r = perform('add-insight', {
      actor: 'self',
      targetId: profile.id,
      input: sampleInput('add-insight') as unknown as ActionInputs['add-insight'],
    })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.refusal.kind).toBe('not-an-actor')
  })

  it('validates input types, required fields and unknown fields', () => {
    const profile = activeProfile()
    const r = run('log-check-in', {
      actor: 'self',
      targetId: profile.id,
      input: { moment: 'not a date', mood: 2.5, energy: 3, setting: 'moon', situationTags: ['nope'], extra: 1 },
    })
    expect(r.ok).toBe(false)
    if (!r.ok) {
      expect(r.refusal.kind).toBe('invalid-input')
      expect(Object.keys(r.refusal.fields!).sort()).toEqual(
        ['extra', 'moment', 'mood', 'setting', 'situationTags', 'stress'].sort(),
      )
    }
  })

  it('checks that references point at an existing record of the right entity', () => {
    const profile = activeProfile()
    const r = run('draft-repair-plan', {
      actor: 'self',
      targetId: profile.id,
      input: { pattern: 'p', ifCue: 'i', thenAction: 't', member: profile.id },
    })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.refusal.fields?.member).toMatch(/circle-member/)
  })

  it('needs a target of the right entity for non-create actions', () => {
    const profile = activeProfile()
    expect(run('keep-insight', { actor: 'self', input: {} }).ok).toBe(false)
    const wrong = run('keep-insight', { actor: 'self', targetId: profile.id, input: {} })
    expect(wrong.ok).toBe(false)
    if (!wrong.ok) expect(wrong.refusal.kind).toBe('invalid-target')
  })

  it('creates a record in the transition state and records history', () => {
    const r = perform('create-profile', { actor: 'self', input: { displayName: 'Ada' } })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.record.values).toEqual({ displayName: 'Ada', status: 'onboarding' })
    const store = load()
    expect(store.records.profile).toHaveLength(1)
    expect(store.history).toEqual([
      expect.objectContaining({ action: 'create-profile', actor: 'self', createdIds: [r.record.id], to: 'onboarding' }),
    ])
  })

  it('copies matching input onto the target on a transition', () => {
    const profile = activeProfile()
    expect(profile.values).toMatchObject({ status: 'active', ageConfirmed: true, noticeAcknowledged: true })
    expect(profile.version).toBe(2)
    expect(load().history.at(-1)).toMatchObject({ action: 'finish-onboarding', from: 'onboarding', to: 'active' })
  })
})

describe('perform: every Action with a "from" refuses from a wrong state', () => {
  const withFrom = behaviour.actions.filter((a) => a.transition?.from)
  it.each(withFrom.map((a) => [a.id]))('%s', (actionId) => {
    const action = getAction(actionId)!
    const entity = getEntity(action.entity)!
    const states = stateAttribute(entity)!.states!
    const wrong = states.filter((s) => !action.transition!.from!.includes(s))
    expect(wrong.length).toBeGreaterThan(0)
    for (const state of wrong) {
      const target = seed(entity.id as EntityId, { status: state })
      const r = run(actionId, { actor: firstActor(actionId), targetId: target.id, input: sampleInput(actionId) })
      expect(r.ok).toBe(false)
      if (!r.ok) expect(r.refusal.kind).toBe('wrong-state')
    }
  })
})

// For each policy: a valid call that it lets through, and a change that trips it.
type PolicyCase = {
  action: string
  actor?: RoleId
  /** Status of the target for the passing call. */
  status: string
  /** Extra input for the passing call. */
  input?: Record<string, unknown>
  /** What changes to trip the policy. */
  trip: { status?: string; input?: Record<string, unknown> }
}

const scoreInput = (source: string) => ({ source, value: 60, tier: 'A' })

const policyCases: Record<PolicyId, PolicyCase> = {
  'finish-getting-started-first': { action: 'log-check-in', status: 'active', trip: { status: 'onboarding' } },
  'answers-run-one-to-five': { action: 'answer-item', status: 'in-progress', input: { value: 5 }, trip: { input: { value: 6 } } },
  'answer-only-while-in-progress': { action: 'answer-item', status: 'in-progress', input: { value: 1 }, trip: { status: 'completed' } },
  'score-only-completed-assessments': { action: 'add-score', status: 'completed', input: scoreInput('self'), trip: { status: 'scored' } },
  'scores-run-zero-to-hundred': { action: 'map-score', status: 'received', input: { ...scoreInput('imported'), value: 0 }, trip: { input: { value: 101 } } },
  'self-scores-are-labeled-self': { action: 'add-score', status: 'completed', input: scoreInput('self'), trip: { input: { source: 'imported' } } },
  'rater-scores-are-labeled-other': { action: 'record-rating', status: 'awaiting', input: scoreInput('invited-other'), trip: { input: { source: 'self' } } },
  'rate-only-while-awaiting': { action: 'record-rating', status: 'awaiting', input: scoreInput('invited-other'), trip: { status: 'drafted' } },
  'invite-only-active-members': { action: 'invite-to-rate', status: 'active', trip: { status: 'removed' } },
  'check-in-scales-run-one-to-five': { action: 'log-check-in', status: 'active', input: { stress: 1 }, trip: { input: { stress: 0 } } },
  'role-scales-run-one-to-five': { action: 'add-life-role', status: 'active', input: { support: 5 }, trip: { input: { support: 6 } } },
  'closeness-runs-one-to-five': { action: 'add-circle-member', status: 'active', input: { closeness: undefined }, trip: { input: { closeness: 9 } } },
  'log-progress-while-climbing': { action: 'log-summit-progress', status: 'active', trip: { status: 'paused' } },
  'tier-c-never-scores': { action: 'map-score', status: 'received', input: { ...scoreInput('imported'), tier: 'B' }, trip: { input: { tier: 'C' } } },
  'imported-scores-are-labeled-imported': { action: 'map-score', status: 'received', input: scoreInput('imported'), trip: { input: { source: 'self' } } },
  'imported-facts-are-labeled-imported': { action: 'map-fact', status: 'received', input: { source: 'imported', tier: 'C' }, trip: { input: { source: 'guided' } } },
  'guided-facts-are-labeled-guided': { action: 'add-fact', status: 'completed', input: { source: 'guided', tier: undefined }, trip: { input: { source: 'imported' } } },
  'map-only-while-received': { action: 'attach-answers', status: 'received', input: { origin: 'imported' }, trip: { status: 'mapped' } },
  'attached-answers-are-imported': { action: 'attach-answers', status: 'received', input: { origin: 'imported' }, trip: { input: { origin: 'taken-here' } } },
  'answer-guided-only-while-in-progress': { action: 'answer-question', status: 'in-progress', trip: { status: 'completed' } },
  'guided-ratings-run-one-to-five': { action: 'answer-question', status: 'in-progress', input: { rating: undefined }, trip: { input: { rating: 0 } } },
  'facts-only-from-finished-sequences': { action: 'add-fact', status: 'completed', input: { source: 'guided', tier: undefined }, trip: { status: 'in-progress' } },
  'guided-facts-carry-no-tier': { action: 'add-fact', status: 'completed', input: { source: 'guided', tier: undefined }, trip: { input: { tier: 'A' } } },
}

describe('perform: every policy', () => {
  it('has a test case for each policy in the DNA', () => {
    expect(Object.keys(policyCases).sort()).toEqual(behaviour.policies.map((p) => p.id).sort())
  })

  it.each(Object.entries(policyCases))('%s', (policyId, c) => {
    const entity = getAction(c.action)!.entity as EntityId
    const actor = c.actor ?? firstActor(c.action)

    const passTarget = seed(entity, { status: c.status })
    const pass = run(c.action, { actor, targetId: passTarget.id, input: sampleInput(c.action, c.input) })
    if (!pass.ok) throw new Error(`expected pass, got ${pass.refusal.kind}: ${pass.refusal.message}`)

    const tripTarget = seed(entity, { status: c.trip.status ?? c.status })
    const trip = run(c.action, {
      actor,
      targetId: tripTarget.id,
      input: sampleInput(c.action, { ...c.input, ...c.trip.input }),
    })
    expect(trip.ok).toBe(false)
    if (!trip.ok) {
      expect(trip.refusal.kind).toBe('denied')
      expect(trip.refusal.policyIds).toContain(policyId)
      expect(trip.refusal.message).toBe(behaviour.policies.find((p) => p.id === policyId)!.description)
    }
  })
})

describe('perform: outputs create linked records', () => {
  it('answer-item → item-response.assessment', () => {
    const assessment = seed('assessment')
    const r = perform('answer-item', { actor: 'self', targetId: assessment.id, input: { itemId: 'mini-ipip-01', value: 4 } })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.created.response.entity).toBe('item-response')
    expect(r.created.response.values).toEqual({ assessment: assessment.id, itemId: 'mini-ipip-01', value: 4 })
    expect(query('item-response')).toHaveLength(1)
  })

  it('map-fact → profile-fact.result, in its initial state', () => {
    const result = seed('external-result')
    const r = perform('map-fact', {
      actor: 'guide',
      targetId: result.id,
      input: {
        statement: 'You lean toward Type 2 language.',
        dimension: 'within',
        layer: 'adaptation',
        component: 'motivations-values-cognition',
        source: 'imported',
        framework: 'enneagram',
        tier: 'C',
        confidence: 'low',
      },
    })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.created.fact.values).toMatchObject({ result: result.id, status: 'proposed', tier: 'C' })
  })

  it('add-fact → profile-fact.session, with no tier', () => {
    const session = seed('guided-session', { status: 'completed' })
    const r = perform('add-fact', {
      actor: 'guide',
      targetId: session.id,
      input: { statement: 'Fairness matters to you.', dimension: 'within', layer: 'adaptation', component: 'motivations-values-cognition', source: 'guided', confidence: 'medium' },
    })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.created.fact.values).toMatchObject({ session: session.id, status: 'proposed', source: 'guided' })
    expect(r.created.fact.values).not.toHaveProperty('tier')
  })

  it('profile actions create the record without changing the profile', () => {
    const profile = activeProfile()
    const r = perform('log-check-in', {
      actor: 'self',
      targetId: profile.id,
      input: { moment: NOW, mood: 4, energy: 3, stress: 2, setting: 'work', situationTags: ['duty'] },
    })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.record).toEqual(profile)
    expect(r.created.checkIn.values).toEqual({ moment: NOW, mood: 4, energy: 3, stress: 2, setting: 'work', situationTags: ['duty'] })
    expect(load().history.at(-1)).toMatchObject({ action: 'log-check-in', targetId: profile.id, createdIds: [r.created.checkIn.id] })
  })
})

describe('available()', () => {
  it('offers lifecycle actions from the current state', () => {
    const goal = seed('goal', { status: 'active' })
    expect(available(goal, 'self').sort()).toEqual(
      ['log-summit-progress', 'pause-climb', 'reach-summit', 'release-summit'].sort(),
    )
    const paused = seed('goal', { status: 'paused' })
    expect(available(paused, 'self').sort()).toEqual(['release-summit', 'resume-climb'].sort())
  })

  it('hides actions a target-only policy denies, and actions for other actors', () => {
    const onboarding = seed('profile', { status: 'onboarding' })
    expect(available(onboarding, 'self')).toEqual(['finish-onboarding'])
    const active = seed('profile', { status: 'active' })
    expect(available(active, 'self')).toContain('log-check-in')
    expect(available(active, 'self')).not.toContain('add-insight')
    expect(available(active, 'guide')).toEqual(['add-insight'])
  })
})

describe('workflowState()', () => {
  it('maps entity states to workflow states', () => {
    const at = (status: string) => workflowState('summit', seed('goal', { status }))
    expect(at('drafting')).toBe('plan-route')
    expect(at('active')).toBe('climb')
    expect(at('paused')).toBe('rest')
    expect(at('reached')).toBe('summit-reached')
    expect(at('released')).toBe('released')
    expect(workflowState('take-assessment', seed('assessment', { status: 'scored' }))).toBe('results-ready')
  })
})
