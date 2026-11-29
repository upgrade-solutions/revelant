import structureJson from '../../dna/revelant.structure.json'
import behaviourJson from '../../dna/revelant.behaviour.json'
import type { BehaviourDoc, DnaAction, DnaAttribute, DnaEntity, DnaWorkflow, StructureDoc } from './schema'

// JSON imports are typed loosely (string, not literal unions), so we assert the
// documented DNA shapes here. The documents are checked by the DNA MCP dry run.
export const structure = structureJson as unknown as StructureDoc
export const behaviour = behaviourJson as unknown as BehaviourDoc

/** DNA document versions the stored data is written under. */
export const DNA_VERSIONS = { structure: 1, behaviour: 1 } as const

const entityById = new Map<string, DnaEntity>(structure.entities.map((e) => [e.id, e]))
const actionById = new Map<string, DnaAction>(behaviour.actions.map((a) => [a.id, a]))

export function getEntity(id: string): DnaEntity | undefined {
  return entityById.get(id)
}

export function getAction(id: string): DnaAction | undefined {
  return actionById.get(id)
}

export function stateAttribute(entity: DnaEntity): DnaAttribute | undefined {
  return entity.attributes.find((a) => a.type === 'state')
}

export function getWorkflow(id: string): DnaWorkflow | undefined {
  return behaviour.workflows.find((w) => w.id === id)
}

export const entityIds: readonly string[] = structure.entities.map((e) => e.id)
