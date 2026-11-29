import type { ActionId, EntityId, EntityValues, RoleId } from '../dna/generated'

export type DnaRecord<E extends EntityId = EntityId> = {
  id: string
  entity: E
  /** attribute name → value (the state attribute is "status") */
  values: EntityValues[E]
  createdAt: string
  updatedAt: string
  version: number
}

export type HistoryEvent = {
  at: string
  action: ActionId
  actor: RoleId
  targetId?: string
  createdIds: string[]
  from?: string
  to?: string
}

export type Store = {
  /** Bump and migrate when the shape changes. */
  schema: 1
  /** DNA document versions the data was written under. */
  dna: { structure: number; behaviour: number }
  records: Partial<Record<EntityId, DnaRecord[]>>
  /** Append-only, for the trail and debugging. */
  history: HistoryEvent[]
}
