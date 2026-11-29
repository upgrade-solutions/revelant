// The only way into localStorage (CLAUDE.md, Rule 2). One key: "revelant:v1".
import { DNA_VERSIONS, behaviour, entityIds } from '../dna/load'
import { migrateStore } from './migrate'
import type { Store } from './types'

export const STORAGE_KEY = 'revelant:v1'

export function emptyStore(): Store {
  return { schema: 1, dna: { ...DNA_VERSIONS }, records: {}, history: [] }
}

let cache: Store | null = null
const listeners = new Set<() => void>()

function notify() {
  for (const l of listeners) l()
}

/** Subscribe to changes (for useSyncExternalStore). Returns an unsubscribe. */
export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** The current store. Returns the same object until the next save, clear or import. */
export function load(): Store {
  if (cache) return cache
  let raw: string | null = null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {
    raw = null
  }
  if (raw) {
    const parsed = parseStore(raw)
    // A store we can't read is treated as empty rather than crashing the app;
    // it stays in localStorage until the next save or a clear.
    cache = parsed.ok ? parsed.store : emptyStore()
  } else {
    cache = emptyStore()
  }
  return cache
}

export function save(store: Store): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  cache = store
  notify()
}

/** Device-level: erase everything Revelant stored. */
export function clearAll(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Nothing stored or storage blocked: either way there's nothing left.
  }
  cache = emptyStore()
  notify()
}

/** Device-level: the whole store as pretty JSON. */
export function exportJson(): string {
  return JSON.stringify(load(), null, 2)
}

export function exportFileName(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `revelant-export-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`
}

export type ImportResult = { ok: true } | { ok: false; message: string }

/** Device-level: replace the store with a Revelant export. Rejects anything malformed. */
export function importJson(text: string): ImportResult {
  const parsed = parseStore(text)
  if (!parsed.ok) return parsed
  save(parsed.store)
  return { ok: true }
}

const NOT_REVELANT = "This file doesn't look like a Revelant export, so nothing was changed."
const actionIds = new Set(behaviour.actions.map((a) => a.id))
const roleIds = new Set(behaviour.roles.map((r) => r.id))
const knownEntities = new Set(entityIds)

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
const isString = (v: unknown): v is string => typeof v === 'string'

type Parsed = { ok: true; store: Store } | { ok: false; message: string }

function parseStore(text: string): Parsed {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, message: "We couldn't read this file. It isn't valid JSON, so nothing was changed." }
  }
  if (!isObject(data) || !('records' in data) || !('schema' in data)) {
    return { ok: false, message: NOT_REVELANT }
  }
  if (data.schema !== 1) {
    return { ok: false, message: 'This export comes from a different version of Revelant, so nothing was changed.' }
  }
  const dna = data.dna
  if (!isObject(dna) || typeof dna.structure !== 'number' || typeof dna.behaviour !== 'number') {
    return { ok: false, message: NOT_REVELANT }
  }
  if (dna.structure !== DNA_VERSIONS.structure || dna.behaviour !== DNA_VERSIONS.behaviour) {
    return { ok: false, message: 'This export was written under a different data model, so nothing was changed.' }
  }
  const records = data.records
  if (!isObject(records)) return { ok: false, message: NOT_REVELANT }
  for (const [entity, list] of Object.entries(records)) {
    if (!knownEntities.has(entity) || !Array.isArray(list)) return { ok: false, message: NOT_REVELANT }
    for (const r of list) {
      if (
        !isObject(r) ||
        !isString(r.id) ||
        r.entity !== entity ||
        !isObject(r.values) ||
        !isString(r.createdAt) ||
        !isString(r.updatedAt) ||
        typeof r.version !== 'number'
      ) {
        return { ok: false, message: 'Some records in this file are damaged, so nothing was changed.' }
      }
    }
  }
  if (!Array.isArray(data.history)) return { ok: false, message: NOT_REVELANT }
  for (const h of data.history) {
    if (
      !isObject(h) ||
      !isString(h.at) ||
      !isString(h.action) ||
      !actionIds.has(h.action) ||
      !isString(h.actor) ||
      !roleIds.has(h.actor) ||
      !Array.isArray(h.createdIds)
    ) {
      return { ok: false, message: 'The history in this file is damaged, so nothing was changed.' }
    }
  }
  return { ok: true, store: migrateStore(data as unknown as Store) }
}

/** Test-only: forget the in-memory copy so the next load() reads localStorage. */
export function resetCacheForTests(): void {
  cache = null
}
