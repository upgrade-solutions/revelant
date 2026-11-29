// Shapes of the DNA documents in dna/*.json (structure/v1, behaviour/v1),
// limited to what the prototype's runtime reads. Plain types with no imports,
// so both the app and scripts/dna-types.ts can use them.

export type AttributeType =
  | 'string'
  | 'boolean'
  | 'datetime'
  | 'enum'
  | 'reference'
  | 'integer'
  | 'number'
  | 'state'

export interface DnaAttribute {
  name: string
  type: AttributeType
  description?: string
  required?: boolean
  key?: boolean
  many?: boolean
  values?: string[]
  entity?: string
  states?: string[]
  initial?: string
}

/** A named particular of an entity (structure/v1). Revelant keeps its sample people here. */
export interface DnaInstance {
  id: string
  name: string
  description?: string
  values?: Record<string, unknown>
}

export interface DnaEntity {
  id: string
  name: string
  description?: string
  attributes: DnaAttribute[]
  instances?: DnaInstance[]
}

export interface DnaRelationship {
  id: string
  name: string
  from: string
  to: string
  cardinality: string
  attribute?: string
}

export interface StructureDoc {
  dna: 'structure/v1'
  id: string
  name: string
  entities: DnaEntity[]
  relationships: DnaRelationship[]
}

export type FieldType = Exclude<AttributeType, 'state'>

export interface DnaField {
  name: string
  type: FieldType
  required?: boolean
  many?: boolean
  values?: string[]
  entity?: string
}

export interface DnaAction {
  id: string
  entity: string
  name: string
  description?: string
  actors?: string[]
  input?: DnaField[]
  output?: DnaField[]
  transition?: { from?: string[]; to: string }
}

export interface DnaOperation {
  id: string
  name: string
  action: string
  actor: string
}

export interface DnaWorkflowState {
  id: string
  name: string
  operations?: string[]
  transitions?: { on: string; to: string }[]
  final?: boolean
}

export interface DnaWorkflow {
  id: string
  name: string
  initial: string
  mainPath?: string[]
  states: DnaWorkflowState[]
}

export type ConditionOp = 'eq' | 'neq' | 'lt' | 'lte' | 'gt' | 'gte' | 'in' | 'notIn'

export type Condition =
  | { subject: 'target' | 'input' | 'actor' | 'context'; path: string; op: ConditionOp; value: unknown }
  | { allOf: Condition[] }
  | { anyOf: Condition[] }
  | { not: Condition }
  | { role: string }

export interface DnaPolicy {
  id: string
  description: string
  target?: string | null
  actions: string[]
  when?: Condition
  effect: { effect: 'allow' | 'deny' | 'require_approval' | 'route' }
}

export interface BehaviourDoc {
  dna: 'behaviour/v1'
  id: string
  name: string
  domain: string
  roles: { id: string; name: string; description?: string }[]
  actions: DnaAction[]
  operations: DnaOperation[]
  workflows: DnaWorkflow[]
  policies: DnaPolicy[]
  defaults?: { default: 'allow' | 'deny' }[]
}
