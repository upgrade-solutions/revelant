// The in-browser DNA runtime (docs/PLAN.md §3). Every record change goes
// through perform(); UI code never mutates records directly.
import { behaviour, getAction, getEntity, getWorkflow, stateAttribute } from './load'
import { evaluate, onlyReadsTarget, type ConditionSubjects } from './conditions'
import type { DnaAction, DnaField, DnaPolicy } from './schema'
import type {
  ActionEntity,
  ActionId,
  ActionInputs,
  ActionOutputs,
  EntityId,
  PolicyId,
  RoleId,
  WorkflowId,
} from './generated'
import { load, save } from '../store/storage'
import type { DnaRecord, HistoryEvent, Store } from '../store/types'

export type RefusalKind =
  | 'unknown-action'
  | 'not-an-actor'
  | 'invalid-input'
  | 'invalid-target'
  | 'wrong-state'
  | 'denied'

export type Refusal = {
  kind: RefusalKind
  message: string
  /** The first policy that denied (DNA order). */
  policyId?: PolicyId
  /** Every policy that denied. */
  policyIds?: PolicyId[]
  /** Field-level messages for invalid-input. */
  fields?: Record<string, string>
}

export type PerformOptions<A extends ActionId> = {
  actor: RoleId
  targetId?: string
  input: ActionInputs[A]
}

export type PerformResult<A extends ActionId> =
  | {
      ok: true
      /** The target after the Action, or the new record for a create Action. */
      record: DnaRecord<ActionEntity[A]>
      created: { [K in keyof ActionOutputs[A]]: DnaRecord<ActionOutputs[A][K] & EntityId> }
    }
  | { ok: false; refusal: Refusal }

const now = () => new Date().toISOString()
const newId = () => crypto.randomUUID()

const isCreateAction = (a: DnaAction) => !!a.transition && !a.transition.from

function refuse(kind: RefusalKind, message: string, extra: Partial<Refusal> = {}): { ok: false; refusal: Refusal } {
  return { ok: false, refusal: { kind, message, ...extra } }
}

function findRecord(store: Store, id: string): DnaRecord | undefined {
  for (const list of Object.values(store.records)) {
    const hit = list?.find((r) => r.id === id)
    if (hit) return hit
  }
  return undefined
}

// ---------- Input validation ----------

function checkField(field: DnaField, value: unknown, store: Store): string | null {
  const one = (v: unknown): string | null => {
    switch (field.type) {
      case 'string':
        return typeof v === 'string' ? null : 'should be text'
      case 'boolean':
        return typeof v === 'boolean' ? null : 'should be true or false'
      case 'number':
        return typeof v === 'number' && Number.isFinite(v) ? null : 'should be a number'
      case 'integer':
        return typeof v === 'number' && Number.isInteger(v) ? null : 'should be a whole number'
      case 'datetime':
        return typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? null : 'should be a date and time'
      case 'enum':
        return typeof v === 'string' && (field.values ?? []).includes(v)
          ? null
          : `should be one of: ${(field.values ?? []).join(', ')}`
      case 'reference': {
        if (typeof v !== 'string') return 'should be a record id'
        const rec = findRecord(store, v)
        if (!rec || (field.entity && rec.entity !== field.entity)) return `should refer to an existing ${field.entity ?? 'record'}`
        return null
      }
    }
  }
  if (field.many) {
    if (!Array.isArray(value)) return 'should be a list'
    for (const v of value) {
      const err = one(v)
      if (err) return `each item ${err}`
    }
    return null
  }
  return one(value)
}

function validateInput(action: DnaAction, input: unknown, store: Store): Record<string, string> | null {
  const errors: Record<string, string> = {}
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return { _: 'input should be an object' }
  }
  const values = input as Record<string, unknown>
  const fields = action.input ?? []
  const known = new Set(fields.map((f) => f.name))
  for (const key of Object.keys(values)) {
    if (!known.has(key)) errors[key] = 'is not an input of this action'
  }
  for (const f of fields) {
    const v = values[f.name]
    if (v === undefined || v === null) {
      if (f.required !== false) errors[f.name] = 'is required'
      continue
    }
    const err = checkField(f, v, store)
    if (err) errors[f.name] = err
  }
  return Object.keys(errors).length ? errors : null
}

// ---------- Policies ----------

function policiesFor(action: DnaAction): DnaPolicy[] {
  const scoped = `${behaviour.domain}/${action.entity}`
  return behaviour.policies.filter(
    (p) =>
      p.actions.includes(action.id) &&
      (p.target === undefined || p.target === null || p.target === behaviour.domain || p.target === scoped),
  )
}

function deniedBy(policies: DnaPolicy[], subjects: ConditionSubjects): DnaPolicy[] {
  const denied: DnaPolicy[] = []
  for (const p of policies) {
    const effect = p.effect.effect
    if (effect === 'require_approval' || effect === 'route') {
      throw new Error(`Policy ${p.id} uses effect "${effect}", which the v0 runtime doesn't support.`)
    }
    const applies = p.when ? evaluate(p.when, subjects) : true
    if (applies && effect === 'deny') denied.push(p)
  }
  return denied
}

function subjectsFor(actor: RoleId, target?: DnaRecord, input?: Record<string, unknown>): ConditionSubjects {
  return {
    target: target ? (target.values as Record<string, unknown>) : undefined,
    input,
    actor: { id: 'local', roles: [actor] },
    context: { now: now() },
  }
}

// ---------- perform ----------

export function perform<A extends ActionId>(actionId: A, options: PerformOptions<A>): PerformResult<A> {
  const { actor, targetId } = options
  const input = (options.input ?? {}) as Record<string, unknown>

  // 1. Find the Action.
  const action = getAction(actionId)
  if (!action) return refuse('unknown-action', `There's no action called "${actionId}".`)
  const entity = getEntity(action.entity)
  if (!entity) throw new Error(`Action ${action.id} names unknown entity ${action.entity}`)

  // 2. Actors.
  if (action.actors?.length && !action.actors.includes(actor)) {
    return refuse('not-an-actor', `${action.name} can't be done by "${actor}".`)
  }

  const store = load()

  // 3. Validate input.
  const fieldErrors = validateInput(action, input, store)
  if (fieldErrors) {
    const summary = Object.entries(fieldErrors)
      .map(([k, v]) => `${k} ${v}`)
      .join('; ')
    return refuse('invalid-input', `Some details aren't right: ${summary}.`, { fields: fieldErrors })
  }

  // 4. Resolve the target.
  const creating = isCreateAction(action)
  let target: DnaRecord | undefined
  if (!creating) {
    if (!targetId) return refuse('invalid-target', `${action.name} needs a ${entity.name.toLowerCase()} to act on.`)
    target = findRecord(store, targetId)
    if (!target || target.entity !== action.entity) {
      return refuse('invalid-target', `Couldn't find that ${entity.name.toLowerCase()}.`)
    }
  }

  // 5. Transition check.
  const stateAttr = stateAttribute(entity)
  const fromState = target && stateAttr ? (target.values as Record<string, unknown>)[stateAttr.name] : undefined
  if (target && action.transition?.from && !action.transition.from.includes(String(fromState))) {
    return refuse('wrong-state', `${action.name} isn't possible while this is ${String(fromState)}.`)
  }

  // 6. Policies.
  const denied = deniedBy(policiesFor(action), subjectsFor(actor, target, input))
  if (denied.length) {
    const first = denied[0]!
    return refuse('denied', first.description, {
      policyId: first.id as PolicyId,
      policyIds: denied.map((p) => p.id as PolicyId),
    })
  }

  // 7. Apply.
  const at = now()
  // Untyped view for the generic write; Store['records'] is keyed per entity.
  const records: Partial<Record<EntityId, DnaRecord[]>> = { ...(store.records as Partial<Record<EntityId, DnaRecord[]>>) }
  const put = (rec: DnaRecord) => {
    const list = records[rec.entity] ?? []
    const i = list.findIndex((r) => r.id === rec.id)
    records[rec.entity] = i === -1 ? [...list, rec] : list.map((r, j) => (j === i ? rec : r))
  }
  const pick = (entityId: string) => {
    const e = getEntity(entityId)!
    const out: Record<string, unknown> = {}
    for (const a of e.attributes) {
      if (a.type !== 'state' && input[a.name] !== undefined) out[a.name] = input[a.name]
    }
    return out
  }

  let record: DnaRecord
  if (creating) {
    const values = pick(entity.id)
    if (stateAttr) values[stateAttr.name] = action.transition!.to
    record = { id: newId(), entity: entity.id as EntityId, values: values as DnaRecord['values'], createdAt: at, updatedAt: at, version: 1 }
    put(record)
  } else if (action.transition) {
    const values = { ...(target!.values as Record<string, unknown>), ...pick(entity.id) }
    if (stateAttr) values[stateAttr.name] = action.transition.to
    record = { ...target!, values: values as DnaRecord['values'], updatedAt: at, version: target!.version + 1 }
    put(record)
  } else {
    record = target!
  }

  const created: Record<string, DnaRecord> = {}
  for (const out of action.output ?? []) {
    if (out.type !== 'reference' || !out.entity || out.many) continue
    const outEntity = getEntity(out.entity)
    if (!outEntity) throw new Error(`Action ${action.id} outputs unknown entity ${out.entity}`)
    const values = pick(outEntity.id)
    const backRef = outEntity.attributes.find((a) => a.type === 'reference' && a.entity === action.entity)
    if (backRef) values[backRef.name] = record.id
    const outState = stateAttribute(outEntity)
    if (outState) values[outState.name] = outState.initial
    const rec: DnaRecord = { id: newId(), entity: outEntity.id as EntityId, values: values as DnaRecord['values'], createdAt: at, updatedAt: at, version: 1 }
    put(rec)
    created[out.name] = rec
  }

  // 8. Persist once, with a history event.
  const event: HistoryEvent = {
    at,
    action: action.id as ActionId,
    actor,
    targetId: record.id,
    createdIds: [...(creating ? [record.id] : []), ...Object.values(created).map((r) => r.id)],
  }
  if (action.transition) {
    if (fromState !== undefined) event.from = String(fromState)
    event.to = action.transition.to
  }
  save({ ...store, records: records as Store['records'], history: [...store.history, event] })

  return { ok: true, record, created } as unknown as PerformResult<A>
}

// ---------- Reading ----------

/** Records of one entity, newest first. */
export function query<E extends EntityId>(
  entity: E,
  filter?: (record: DnaRecord<E>) => boolean,
  store: Store = load(),
): DnaRecord<E>[] {
  const list = (store.records[entity] ?? []) as DnaRecord<E>[]
  // Newest first. Records made in the same millisecond keep reverse insertion order.
  const indexed = list.map((r, i) => [r, i] as const).filter(([r]) => !filter || filter(r))
  return indexed
    .sort(([a, i], [b, j]) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : j - i))
    .map(([r]) => r)
}

export function getRecord(id: string, store: Store = load()): DnaRecord | undefined {
  return findRecord(store, id)
}

/**
 * Actions the UI may offer on a record: the actor may perform them, the
 * record's state allows them, and no policy that reads only the target denies
 * them. Input-based rules are checked on perform.
 */
export function available(record: DnaRecord, actor: RoleId): ActionId[] {
  const entity = getEntity(record.entity)
  if (!entity) return []
  const stateAttr = stateAttribute(entity)
  const state = stateAttr ? (record.values as Record<string, unknown>)[stateAttr.name] : undefined
  const subjects = subjectsFor(actor, record)
  return behaviour.actions
    .filter((a) => a.entity === record.entity && !isCreateAction(a))
    .filter((a) => !a.actors?.length || a.actors.includes(actor))
    .filter((a) => !a.transition?.from || a.transition.from.includes(String(state)))
    .filter((a) => {
      const targetOnly = policiesFor(a).filter((p) => !p.when || onlyReadsTarget(p.when))
      return deniedBy(targetOnly, subjects).length === 0
    })
    .map((a) => a.id as ActionId)
}

/**
 * The workflow state a record is in, derived from its entity state: the
 * workflow's initial state matches the entity's initial state, and each
 * workflow transition lands where its Action's transition lands.
 */
export function workflowState(workflowId: WorkflowId, record: DnaRecord): string | undefined {
  const workflow = getWorkflow(workflowId)
  const entity = getEntity(record.entity)
  if (!workflow || !entity) return undefined
  const stateAttr = stateAttribute(entity)
  if (!stateAttr) return undefined
  const state = (record.values as Record<string, unknown>)[stateAttr.name]
  if (state === stateAttr.initial) return workflow.initial
  const opAction = new Map(behaviour.operations.map((o) => [o.id, o.action]))
  for (const ws of workflow.states) {
    for (const t of ws.transitions ?? []) {
      const action = getAction(opAction.get(t.on) ?? '')
      if (action?.entity === entity.id && action.transition?.to === state) return t.to
    }
  }
  return undefined
}
