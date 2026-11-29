import { useMemo, useState } from 'react'
import type { Answer, Question, Sequence } from '../../content/guidedSequences'
import { matchesCrisisPhrase } from '../../content/safety'
import { answerQuestion, finishSession, latestSession, sessionAnswers, startSession, stopSession } from '../../domain/guided'
import { profileItems } from '../../domain/profileView'
import { useProfile } from '../../store/useProfile'
import { useStore } from '../../store/useStore'
import { Card } from '../../ui/Card'
import { questionById, type FundamentalQuestionId } from '../../content/aspects'
import { ItemCard } from '../../ui/ItemCard'
import { useShowSafetyCard } from '../../ui/SafetyCard'

/** "Build your profile": a sequence asked inline, one question at a time. */
export function GuidedThread({ sequence }: { sequence: Sequence }) {
  const store = useStore()
  const profile = useProfile()
  const showSafety = useShowSafetyCard()
  const [error, setError] = useState<string | null>(null)

  const session = latestSession(sequence.id, store)
  const inProgress = session?.values.status === 'in-progress' ? session : undefined
  const answers = useMemo(() => (inProgress ? sessionAnswers(inProgress.id, store) : {}), [inProgress, store])
  const heard = useMemo(() => {
    const sessionOf = new Map((store.records['profile-fact'] ?? []).map((f) => [f.id, f.values.session]))
    const sequenceOf = new Map((store.records['guided-session'] ?? []).map((g) => [g.id, g.values.sequence]))
    // profileItems is newest first; show facts in the order the questions were asked.
    return profileItems(store)
      .filter((i) => i.source === 'guided' && sequenceOf.get(sessionOf.get(i.id) ?? '') === sequence.id)
      .reverse()
  }, [store, sequence.id])

  const total = sequence.questions.length
  const current = sequence.questions.find((q) => !(q.id in answers))
  const answeredCount = sequence.questions.filter((q) => q.id in answers).length

  const report = (r: { ok: boolean; message?: string }) => {
    setError(r.ok ? null : (r.message ?? 'Something went wrong.'))
    return r.ok
  }

  function begin() {
    if (!profile) return
    report(startSession(profile.id, sequence))
  }

  function submit(q: Question, answer: Answer) {
    if (!inProgress) return
    if (!report(answerQuestion(inProgress.id, q.id, answer))) return
    // Save first, then offer help if the words call for it. Nothing about the match is stored.
    if (answer.text && matchesCrisisPhrase(answer.text)) showSafety()
    const isLast = sequence.questions.every((x) => x.id === q.id || x.id in answers)
    if (isLast) report(finishSession(inProgress.id, sequence))
  }

  if (inProgress && current) {
    const previous = sequence.questions.filter((q) => q.id in answers)
    return (
      <Card className="thread">
        <div className="row-between">
          <h2 className="card-title">{sequence.title}</h2>
          <span className="muted small" aria-live="polite">
            {answeredCount + 1} of {total}
          </span>
        </div>
        <div className="progress" aria-hidden>
          <span style={{ width: `${(answeredCount / total) * 100}%` }} />
        </div>
        {previous.length > 0 && (
          <ol className="thread-past">
            {previous.map((q) => (
              <li key={q.id}>
                <span className="muted">{q.text}</span>
                <span>{describeAnswer(q, answers[q.id]!)}</span>
              </li>
            ))}
          </ol>
        )}
        <QuestionCard key={current.id} question={current} onAnswer={(a) => submit(current, a)} />
        {error && <p className="notice-error" role="alert">{error}</p>}
        <button type="button" className="link-quiet" onClick={() => report(stopSession(inProgress.id))}>
          Stop for now
        </button>
      </Card>
    )
  }

  if (heard.length > 0) {
    // Group what we heard under the fundamental question each fact helps answer.
    const groups: { title?: string; items: typeof heard }[] = []
    for (const item of heard) {
      const title = item.fundamentalQuestion ? questionById[item.fundamentalQuestion as FundamentalQuestionId]?.text : undefined
      const group = groups.find((g) => g.title === title)
      if (group) group.items.push(item)
      else groups.push({ title, items: [item] })
    }
    return (
      <Card className="thread">
        <h2 className="card-title">Here’s what we heard</h2>
        <p className="muted small">
          Your answers to “{sequence.title}”, as statements on your profile. Your own words, not a measurement. Keep
          what fits.
        </p>
        <div className="stack">
          {groups.map((g) => (
            <section key={g.title ?? 'other'} className="stack-sm">
              {g.title && <h3 className="fq-question">{g.title}</h3>}
              {g.items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </section>
          ))}
        </div>
        <button type="button" className="link-quiet" onClick={begin}>
          Answer these again
        </button>
      </Card>
    )
  }

  const stopped = session?.values.status === 'abandoned'
  return (
    <Card className="thread">
      <p className="eyebrow">Build your profile</p>
      <h2 className="card-title">{sequence.title}</h2>
      <p className="muted">{sequence.intro}</p>
      <button type="button" className="button button-primary" onClick={begin}>
        {stopped ? 'Start again' : 'Start'}
      </button>
      {error && <p className="notice-error" role="alert">{error}</p>}
    </Card>
  )
}

function describeAnswer(q: Question, a: Answer): string {
  if (a.skipped) return 'Skipped'
  if (a.choices?.length) return a.choices.map((c) => q.options?.find((o) => o.id === c)?.label ?? c).join(' · ')
  if (a.rating !== undefined && q.type.kind === 'scale') return `${a.rating} of 5`
  return a.text ?? ''
}

function QuestionCard({ question, onAnswer }: { question: Question; onAnswer: (a: Answer) => void }) {
  const [picked, setPicked] = useState<string[]>([])
  const [text, setText] = useState('')
  const t = question.type
  const skip = (
    <button type="button" className="button button-small button-ghost" onClick={() => onAnswer({ skipped: true })}>
      Skip
    </button>
  )

  return (
    <div className="question">
      {question.leadsTo && (
        <p className="eyebrow leads-to">Helps answer: {questionById[question.leadsTo].text}</p>
      )}
      <p className="question-text" id={`q-${question.id}`}>
        {question.text}
      </p>

      {t.kind === 'single' && (
        <div className="chips" role="group" aria-labelledby={`q-${question.id}`}>
          {question.options!.map((o) => (
            <button key={o.id} type="button" className="chip" onClick={() => onAnswer({ choices: [o.id] })}>
              {o.label}
            </button>
          ))}
        </div>
      )}

      {t.kind === 'multi' && (
        <>
          <p className="muted small">Pick up to {t.max}.</p>
          <div className="chips" role="group" aria-labelledby={`q-${question.id}`}>
            {question.options!.map((o) => {
              const on = picked.includes(o.id)
              const full = !on && picked.length >= t.max
              return (
                <button
                  key={o.id}
                  type="button"
                  className={`chip ${on ? 'chip-on' : ''}`}
                  aria-pressed={on}
                  disabled={full}
                  onClick={() =>
                    setPicked((cur) =>
                      cur.includes(o.id) ? cur.filter((x) => x !== o.id) : cur.length < t.max ? [...cur, o.id] : cur,
                    )
                  }
                >
                  {o.label}
                </button>
              )
            })}
          </div>
        </>
      )}

      {t.kind === 'scale' && (
        <div className="scale" role="group" aria-labelledby={`q-${question.id}`}>
          <div className="scale-dots">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                className="scale-dot"
                aria-label={`${n}${n === 1 ? `, ${t.low}` : n === 5 ? `, ${t.high}` : ''}`}
                onClick={() => onAnswer({ rating: n })}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="row-between muted small">
            <span>{t.low}</span>
            <span>{t.high}</span>
          </div>
        </div>
      )}

      {t.kind === 'text' && (
        <label className="field">
          <span className="visually-hidden">Your answer</span>
          <textarea
            className="input textarea"
            maxLength={t.max}
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <span className="muted small">
            {text.length} / {t.max}
          </span>
        </label>
      )}

      <div className="row">
        {t.kind === 'multi' && (
          <button
            type="button"
            className="button button-small button-primary"
            disabled={!picked.length}
            onClick={() => onAnswer({ choices: picked })}
          >
            Next
          </button>
        )}
        {t.kind === 'text' && (
          <button
            type="button"
            className="button button-small button-primary"
            disabled={!text.trim()}
            onClick={() => onAnswer({ text })}
          >
            Next
          </button>
        )}
        {skip}
      </div>
    </div>
  )
}
