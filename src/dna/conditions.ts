// Evaluates DNA policy conditions (docs/PLAN.md §3, Conditions).
import type { Condition, ConditionOp } from './schema'

export type ConditionSubjects = {
  target?: Record<string, unknown>
  input?: Record<string, unknown>
  actor: { id: string; roles: string[] }
  context: { now: string }
}

export class UnsupportedConditionError extends Error {
  readonly kind = 'unsupported-condition'
  constructor(detail: string) {
    super(`unsupported-condition: ${detail}`)
  }
}

function readPath(subject: unknown, path: string): unknown {
  let value: unknown = subject
  for (const key of path.split('.')) {
    if (typeof value !== 'object' || value === null) return undefined
    value = (value as Record<string, unknown>)[key]
  }
  return value
}

const isMissing = (v: unknown) => v === undefined || v === null

function compare(op: ConditionOp, actual: unknown, expected: unknown): boolean {
  switch (op) {
    case 'eq':
      return actual === expected
    case 'neq':
      return actual !== expected
    case 'lt':
    case 'lte':
    case 'gt':
    case 'gte': {
      // A missing value never trips a range rule (so an omitted optional field is fine).
      if (isMissing(actual)) return false
      if (typeof actual !== typeof expected || (typeof actual !== 'number' && typeof actual !== 'string')) return false
      const a = actual as number | string
      const b = expected as number | string
      return op === 'lt' ? a < b : op === 'lte' ? a <= b : op === 'gt' ? a > b : a >= b
    }
    case 'in':
      if (isMissing(actual)) return false
      return Array.isArray(expected) && expected.includes(actual)
    case 'notIn':
      if (isMissing(actual)) return true
      return Array.isArray(expected) && !expected.includes(actual)
    default:
      throw new UnsupportedConditionError(`op ${String(op)}`)
  }
}

export function evaluate(condition: Condition, subjects: ConditionSubjects): boolean {
  if ('allOf' in condition) return condition.allOf.every((c) => evaluate(c, subjects))
  if ('anyOf' in condition) return condition.anyOf.some((c) => evaluate(c, subjects))
  if ('not' in condition) return !evaluate(condition.not, subjects)
  if ('role' in condition) return subjects.actor.roles.includes(condition.role)
  if ('subject' in condition) {
    const subject = subjects[condition.subject]
    return compare(condition.op, readPath(subject, condition.path), condition.value)
  }
  throw new UnsupportedConditionError(JSON.stringify(condition))
}

/** Does this condition only read the target (and actor/context)? Used by available(). */
export function onlyReadsTarget(condition: Condition): boolean {
  if ('allOf' in condition) return condition.allOf.every(onlyReadsTarget)
  if ('anyOf' in condition) return condition.anyOf.every(onlyReadsTarget)
  if ('not' in condition) return onlyReadsTarget(condition.not)
  if ('role' in condition) return true
  if ('subject' in condition) return condition.subject !== 'input'
  return false
}
