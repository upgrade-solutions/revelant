// Person fixtures ("DNA runs"): a person is replayed into the store by
// performing the same Actions the app would, in order. Device-level: loading
// one replaces whatever is on this device.
import timJson from '../fixtures/people/tim.json'
import mercyJson from '../fixtures/people/mercy.json'
import edenJson from '../fixtures/people/eden.json'
import { perform } from '../dna/runtime'
import { parseImportFile, type ImportFile } from '../content/importMapping'
import { sequenceById, type Answer } from '../content/guidedSequences'
import { clearAll } from '../store/storage'
import { answerQuestion, finishSession, startSession } from './guided'
import { runImport } from './imports'

export type PersonRun = {
  format: 'revelant-person/v1'
  id: string
  displayName: string
  /** One line for the chooser. */
  about: string
  imports: ImportFile[]
  /** Optional guided answers, by sequence id then question id. */
  guided: Record<string, Record<string, Answer>>
}

function asRun(json: unknown): PersonRun {
  const run = json as PersonRun
  for (const f of run.imports) {
    const parsed = parseImportFile(f)
    if (!parsed.ok) throw new Error(`Fixture ${run.id}: ${parsed.message}`)
  }
  return run
}

export const people: PersonRun[] = [asRun(timJson), asRun(mercyJson), asRun(edenJson)]

export type LoadOutcome = { ok: true; profileId: string } | { ok: false; message: string }

export function loadPerson(run: PersonRun): LoadOutcome {
  clearAll()
  const profile = perform('create-profile', {
    actor: 'self',
    input: { displayName: run.displayName, isSample: true, startedAt: new Date().toISOString() },
  })
  if (!profile.ok) return { ok: false, message: profile.refusal.message }
  const profileId = profile.record.id

  const onboarded = perform('finish-onboarding', {
    actor: 'self',
    targetId: profileId,
    input: { ageConfirmed: true, noticeAcknowledged: true },
  })
  if (!onboarded.ok) return { ok: false, message: onboarded.refusal.message }

  for (const file of run.imports) {
    const imported = runImport(profileId, file, 'sample')
    if (!imported.ok) return imported
    const accepted = perform('accept-import', { actor: 'self', targetId: imported.resultId, input: {} })
    if (!accepted.ok) return { ok: false, message: accepted.refusal.message }
  }

  for (const [sequenceId, answers] of Object.entries(run.guided)) {
    const sequence = sequenceById[sequenceId]
    if (!sequence) return { ok: false, message: `Unknown guided sequence ${sequenceId}` }
    const session = startSession(profileId, sequence)
    if (!session.ok) return session
    for (const [questionId, answer] of Object.entries(answers)) {
      const r = answerQuestion(session.value, questionId, answer)
      if (!r.ok) return r
    }
    const done = finishSession(session.value, sequence)
    if (!done.ok) return done
  }

  return { ok: true, profileId }
}
