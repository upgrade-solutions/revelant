// Sample people live in the DNA as instances (dna/revelant.structure.json):
// profile instances, and the external-result, guided-session and
// guided-answer instances that point at them. Loading a person replays those
// instances through the runtime, performing the same Actions the app would,
// so every record still comes through perform(). Device-level: loading one
// replaces whatever is on this device.
import { structure } from '../dna/load'
import { perform } from '../dna/runtime'
import type { DnaInstance } from '../dna/schema'
import { parseImportFile, type ImportFile } from '../content/importMapping'
import { sequenceById, type Answer } from '../content/guidedSequences'
import { clearAll } from '../store/storage'
import { answerQuestion, finishSession, startSession } from './guided'
import { runImport } from './imports'

type Values = Record<string, unknown>

const instancesOf = (entity: string): DnaInstance[] =>
  structure.entities.find((e) => e.id === entity)?.instances ?? []

export type Person = {
  id: string
  displayName: string
  /** One line for the chooser (the instance description). */
  about: string
}

export const people: Person[] = instancesOf('profile').map((p) => ({
  id: p.id,
  displayName: String(p.values?.displayName ?? p.name),
  about: p.description ?? '',
}))

/** An external-result instance, as the import file it stands for. */
function asImportFile(r: DnaInstance): ImportFile {
  const v = (r.values ?? {}) as Values
  const file: unknown = {
    format: 'revelant-import/v1',
    simulated: true,
    framework: v.framework,
    provider: v.providerName,
    summary: v.summary,
    ...(v.typeCode ? { type: { code: v.typeCode, wing: v.wings ?? null } } : {}),
    ...(v.themes ? { themes: v.themes } : {}),
  }
  const parsed = parseImportFile(file)
  if (!parsed.ok) throw new Error(`DNA instance ${r.id}: ${parsed.message}`)
  return parsed.file
}

function asAnswer(v: Values): Answer {
  return {
    ...(Array.isArray(v.choices) ? { choices: v.choices as string[] } : {}),
    ...(typeof v.rating === 'number' ? { rating: v.rating } : {}),
    ...(typeof v.text === 'string' ? { text: v.text } : {}),
    ...(v.skipped === true ? { skipped: true } : {}),
  }
}

export type LoadOutcome = { ok: true; profileId: string } | { ok: false; message: string }

export function loadPerson(person: Pick<Person, 'id'>): LoadOutcome {
  const instance = instancesOf('profile').find((p) => p.id === person.id)
  if (!instance) return { ok: false, message: `No sample person called ${person.id}.` }
  const pv = (instance.values ?? {}) as Values

  clearAll()
  const profile = perform('create-profile', {
    actor: 'self',
    input: { displayName: String(pv.displayName ?? instance.name), isSample: true, startedAt: new Date().toISOString() },
  })
  if (!profile.ok) return { ok: false, message: profile.refusal.message }
  const profileId = profile.record.id

  if (pv.status === 'active') {
    const onboarded = perform('finish-onboarding', {
      actor: 'self',
      targetId: profileId,
      input: { ageConfirmed: pv.ageConfirmed === true, noticeAcknowledged: pv.noticeAcknowledged === true },
    })
    if (!onboarded.ok) return { ok: false, message: onboarded.refusal.message }
  }

  for (const r of instancesOf('external-result').filter((x) => x.values?.profile === instance.id)) {
    const imported = runImport(profileId, asImportFile(r), 'sample')
    if (!imported.ok) return imported
    const status = r.values?.status
    if (status === 'accepted' || status === 'discarded') {
      const action = status === 'accepted' ? 'accept-import' : 'discard-import'
      const done = perform(action, { actor: 'self', targetId: imported.resultId, input: {} })
      if (!done.ok) return { ok: false, message: done.refusal.message }
    }
  }

  const answers = instancesOf('guided-answer')
  for (const s of instancesOf('guided-session').filter((x) => x.values?.profile === instance.id)) {
    const sequence = sequenceById[String(s.values?.sequence)]
    if (!sequence) return { ok: false, message: `DNA instance ${s.id}: unknown sequence` }
    const session = startSession(profileId, sequence)
    if (!session.ok) return session
    for (const a of answers.filter((x) => x.values?.session === s.id)) {
      const r = answerQuestion(session.value, String(a.values?.questionId), asAnswer(a.values ?? {}))
      if (!r.ok) return r
    }
    if (s.values?.status === 'profiled' || s.values?.status === 'completed') {
      const done = finishSession(session.value, sequence)
      if (!done.ok) return done
    }
  }

  return { ok: true, profileId }
}
