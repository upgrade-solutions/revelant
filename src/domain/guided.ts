// Guided sequences through the DNA runtime:
// start-guided-session → answer-question × n → complete-guided-session →
// add-fact × n (guide) → finish-facts (guide).
import { perform, query } from '../dna/runtime'
import { GUIDED_FRAMEWORK, type Answer, type Sequence } from '../content/guidedSequences'
import { load } from '../store/storage'
import type { DnaRecord, Store } from '../store/types'

export type StepResult<T = void> = { ok: true; value: T } | { ok: false; message: string }

const fail = (message: string) => ({ ok: false as const, message })

/** The newest session for a sequence, in any state. */
export function latestSession(sequenceId: string, store: Store = load()): DnaRecord<'guided-session'> | undefined {
  return query('guided-session', (s) => s.values.sequence === sequenceId, store)[0]
}

/** The newest session whose facts are in (state profiled). Older ones are superseded. */
export function latestProfiledSession(sequenceId: string, store: Store = load()) {
  return query('guided-session', (s) => s.values.sequence === sequenceId && s.values.status === 'profiled', store)[0]
}

/** Answers given in a session, by question id (the newest answer wins). */
export function sessionAnswers(sessionId: string, store: Store = load()): Record<string, Answer> {
  const out: Record<string, Answer> = {}
  // Oldest to newest, so a later answer to the same question wins.
  const answers = (store.records['guided-answer'] ?? []) as DnaRecord<'guided-answer'>[]
  for (const a of answers) {
    if (a.values.session !== sessionId) continue
    const v = a.values
    if (!v.questionId) continue
    out[v.questionId] = {
      ...(v.choices ? { choices: v.choices } : {}),
      ...(v.rating !== undefined ? { rating: v.rating } : {}),
      ...(v.text !== undefined ? { text: v.text } : {}),
      ...(v.skipped ? { skipped: true } : {}),
    }
  }
  return out
}

export function startSession(profileId: string, sequence: Sequence): StepResult<string> {
  const r = perform('start-guided-session', {
    actor: 'self',
    targetId: profileId,
    input: { sequence: sequence.id, dimension: sequence.dimension, startedAt: new Date().toISOString() },
  })
  return r.ok ? { ok: true, value: r.created.session.id } : fail(r.refusal.message)
}

export function answerQuestion(sessionId: string, questionId: string, answer: Answer): StepResult {
  const input = answer.skipped
    ? { questionId, skipped: true }
    : {
        questionId,
        ...(answer.choices?.length ? { choices: answer.choices } : {}),
        ...(answer.rating !== undefined ? { rating: answer.rating } : {}),
        ...(answer.text?.trim() ? { text: answer.text.trim() } : {}),
      }
  const r = perform('answer-question', { actor: 'self', targetId: sessionId, input })
  return r.ok ? { ok: true, value: undefined } : fail(r.refusal.message)
}

export function stopSession(sessionId: string): StepResult {
  const r = perform('abandon-guided-session', { actor: 'self', targetId: sessionId, input: {} })
  return r.ok ? { ok: true, value: undefined } : fail(r.refusal.message)
}

/** Finish the sequence and let the guide derive facts from the templates. Returns the new fact ids. */
export function finishSession(sessionId: string, sequence: Sequence): StepResult<string[]> {
  const done = perform('complete-guided-session', { actor: 'self', targetId: sessionId, input: {} })
  if (!done.ok) return fail(done.refusal.message)

  const ids: string[] = []
  for (const f of sequence.facts(sessionAnswers(sessionId))) {
    const r = perform('add-fact', {
      actor: 'guide',
      targetId: sessionId,
      input: { ...f, source: 'guided', framework: GUIDED_FRAMEWORK },
    })
    if (!r.ok) return fail(r.refusal.message)
    ids.push(r.created.fact.id)
  }
  const finished = perform('finish-facts', { actor: 'guide', targetId: sessionId, input: {} })
  if (!finished.ok) return fail(finished.refusal.message)
  return { ok: true, value: ids }
}
