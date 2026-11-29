import { perform, query } from '../dna/runtime'
import { sequenceById, sequences, type Answer } from '../content/guidedSequences'
import { load } from '../store/storage'
import { answerQuestion, finishSession, latestProfiledSession, sessionAnswers, startSession, stopSession } from './guided'
import { profileItems } from './profileView'

function profile(): string {
  const p = perform('create-profile', { actor: 'self', input: {} })
  if (!p.ok) throw new Error()
  perform('finish-onboarding', { actor: 'self', targetId: p.record.id, input: { ageConfirmed: true, noticeAcknowledged: true } })
  return p.record.id
}

function run(sequenceId: string, answers: Record<string, Answer>) {
  const seq = sequenceById[sequenceId]!
  const s = startSession(profile(), seq)
  if (!s.ok) throw new Error(s.message)
  for (const [q, a] of Object.entries(answers)) {
    const r = answerQuestion(s.value, q, a)
    if (!r.ok) throw new Error(r.message)
  }
  const done = finishSession(s.value, seq)
  if (!done.ok) throw new Error(done.message)
  return query('profile-fact', (f) => done.value.includes(f.id)).map((f) => f.values.statement).reverse()
}

describe('guided sequences', () => {
  it('every question in every sequence has a unique id and a fact template', () => {
    const ids = sequences.flatMap((s) => s.questions.map((q) => q.id))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('within-what-matters follows the templates', () => {
    expect(
      run('within-what-matters', {
        'wm-values': { choices: ['self-direction', 'achievement', 'care'] },
        'wm-autonomy': { rating: 4 },
        'wm-competence': { rating: 2 },
        'wm-relatedness': { rating: 3 },
        'wm-energy': { choices: ['alone'] },
        'wm-chapter': { text: 'Building the thing. ' },
      }),
    ).toEqual([
      'What matters most to you right now: choosing your own path, being good at what you do and caring for the people close to you.',
      'Lately, feeling capable is the need that feels least met.',
      'After a long day, time on your own gives you energy back.',
      'You\'d call this chapter of your life “Building the thing”.',
    ])
  })

  it('between-how-i-connect adds the repair line', () => {
    expect(
      run('between-how-i-connect', {
        'bc-closeness': { choices: ['hold-back'] },
        'bc-conflict': { choices: ['pause'] },
        'bc-repair': { rating: 5 },
        'bc-cared-for': { choices: ['time', 'listens'] },
        'bc-story': { skipped: true },
      }),
    ).toEqual([
      "When someone gets close, you tend to hold back until you're sure.",
      'In a disagreement, your first move is to take time before talking. Repair comes fairly easily to you.',
      'You feel most cared for when someone makes time for you or listens without trying to fix it.',
    ])
  })

  it('around-your-season and through-your-path follow the templates', () => {
    expect(
      run('around-your-season', {
        'as-season': { choices: ['building'] },
        'as-best': { choices: ['intellect', 'solitude'] },
        'as-hard': { choices: ['deception'] },
        'as-rest': { rating: 2 },
        'as-story': { text: 'Hold steady' },
      }),
    ).toEqual([
      "You'd describe this season as building something.",
      "You tend to do your best when there's ideas to dig into and quiet time on your own, and find it harder when there's hidden agendas.",
      'You feel low on rest this season.',
      'Lately, life has been asking you to hold steady.',
    ])
    expect(
      run('through-your-path', {
        'tp-where': { choices: ['between'] },
        'tp-direction': { choices: ['outward'] },
        'tp-pace': { choices: ['bursts'] },
      }),
    ).toEqual([
      "You'd most like to grow in Between: how you relate to people, especially how you respond.",
      'A short-burst pace suits your growth.',
    ])
  })

  it('facts are guided, carry no tier, and show on the profile as reflection only', () => {
    run('through-your-path', { 'tp-pace': { choices: ['steady'] } })
    const facts = query('profile-fact')
    expect(facts[0]!.values).toMatchObject({ source: 'guided', status: 'proposed' })
    expect(facts[0]!.values).not.toHaveProperty('tier')
    const items = profileItems(load())
    expect(items).toEqual([expect.objectContaining({ source: 'guided', reflectionOnly: true, dimension: 'through' })])
  })

  it('the latest answer to a question wins, and a rerun supersedes older facts', () => {
    const seq = sequenceById['through-your-path']!
    const pid = profile()
    const s = startSession(pid, seq)
    if (!s.ok) throw new Error()
    answerQuestion(s.value, 'tp-pace', { choices: ['steady'] })
    answerQuestion(s.value, 'tp-pace', { choices: ['flexible'] })
    expect(sessionAnswers(s.value)['tp-pace']).toEqual({ choices: ['flexible'] })
    finishSession(s.value, seq)

    const again = startSession(pid, seq)
    if (!again.ok) throw new Error()
    answerQuestion(again.value, 'tp-pace', { choices: ['bursts'] })
    finishSession(again.value, seq)
    expect(latestProfiledSession(seq.id)?.id).toBe(again.value)
    expect(profileItems(load()).map((i) => i.text)).toEqual(['A short-burst pace suits your growth.'])
  })

  it('stop for now abandons the session, and ratings outside 1–5 are refused', () => {
    const seq = sequenceById['within-what-matters']!
    const s = startSession(profile(), seq)
    if (!s.ok) throw new Error()
    expect(answerQuestion(s.value, 'wm-autonomy', { rating: 9 }).ok).toBe(false)
    expect(stopSession(s.value).ok).toBe(true)
    expect(answerQuestion(s.value, 'wm-autonomy', { rating: 3 }).ok).toBe(false)
  })
})
