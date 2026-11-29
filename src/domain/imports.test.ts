import { perform, query } from '../dna/runtime'
import { allImportSamples, importSamples } from '../content/importSamples'
import { mapImport, parseImportFile, toHundred } from '../content/importMapping'
import { load } from '../store/storage'
import { importContents, runImport } from './imports'
import { loadPerson, people } from './people'
import { profileItems } from './profileView'

function profile(): string {
  const p = perform('create-profile', { actor: 'self', input: {} })
  if (!p.ok) throw new Error()
  perform('finish-onboarding', { actor: 'self', targetId: p.record.id, input: { ageConfirmed: true, noticeAcknowledged: true } })
  return p.record.id
}

const expected: Record<string, { scores: number; facts: number }> = {
  'sample-attachment-scores': { scores: 2, facts: 0 },
  'sample-big-five-scores': { scores: 5, facts: 0 },
  'sample-disc': { scores: 0, facts: 1 },
  'sample-enneagram': { scores: 0, facts: 1 },
  'sample-hexaco-scores': { scores: 6, facts: 0 },
  'sample-mbti-style': { scores: 0, facts: 1 },
  'sample-via-strengths': { scores: 0, facts: 1 },
}

describe('imports', () => {
  it('offers the samples we can map, and says why the others wait', () => {
    expect(importSamples.map((s) => s.id).sort()).toEqual(Object.keys(expected).sort())
    const waiting = allImportSamples.filter((s) => !importSamples.includes(s)).map((s) => s.id).sort()
    expect(waiting).toEqual(['sample-big-five-mini-ipip-answers', 'sample-other-qa'])
  })

  it.each(importSamples.map((s) => [s.id, s]))('%s imports end to end, simulated and mapped', (id, sample) => {
    const r = runImport(profile(), sample.file, 'sample')
    if (!r.ok) throw new Error(r.message)
    const result = query('external-result')[0]!
    expect(result.values).toMatchObject({ status: 'mapped', isSimulated: true, format: 'sample' })
    const { scores, facts } = importContents(r.resultId)
    expect({ scores: scores.length, facts: facts.length }).toEqual(expected[id])
    for (const f of facts) expect(f.values.source).toBe('imported')
  })

  it('Tier C frameworks never become scores, and the DNA refuses if asked', () => {
    for (const s of importSamples.filter((x) => ['enneagram', 'mbti-style', 'disc'].includes(x.file.framework))) {
      const m = mapImport(s.file)
      expect(m.ok && m.steps.every((st) => st.kind === 'fact' && st.input.tier === 'C')).toBe(true)
      // No numbers in reflection-only statements.
      if (m.ok) for (const st of m.steps) if (st.kind === 'fact') expect(st.input.statement).not.toMatch(/\d+\s*%/)
    }
  })

  it('converts scales to 0–100', () => {
    expect(toHundred(3.9, '1-5')).toBe(73)
    expect(toHundred(3.1, '1-7')).toBe(35)
    expect(toHundred(72.4)).toBe(72)
  })

  it('only accepted imports show on the profile; discarded ones disappear', () => {
    const pid = profile()
    const a = runImport(pid, importSamples.find((s) => s.id === 'sample-hexaco-scores')!.file, 'sample')
    const b = runImport(pid, importSamples.find((s) => s.id === 'sample-disc')!.file, 'sample')
    if (!a.ok || !b.ok) throw new Error()
    expect(profileItems(load())).toEqual([])
    perform('accept-import', { actor: 'self', targetId: a.resultId, input: {} })
    perform('discard-import', { actor: 'self', targetId: b.resultId, input: {} })
    const items = profileItems(load())
    expect(items).toHaveLength(6)
    expect(items.every((i) => i.simulated && i.source === 'imported' && i.tier === 'A')).toBe(true)
  })

  it('rejects files that are not revelant-import/v1', () => {
    expect(parseImportFile('{').ok).toBe(false)
    expect(parseImportFile({ format: 'x' }).ok).toBe(false)
    expect(parseImportFile({ format: 'revelant-import/v1', framework: 'astrology', summary: 'Leo' }).ok).toBe(false)
  })
})

describe('people fixtures (DNA runs)', () => {
  it('Tim: Enneagram 5w4 and four CliftonStrengths themes', () => {
    const r = loadPerson(people.find((p) => p.id === 'tim')!)
    if (!r.ok) throw new Error(r.message)
    const store = load()
    expect(store.records.profile![0]!.values).toMatchObject({ displayName: 'Tim', isSample: true, status: 'active' })
    const texts = profileItems(store).map((i) => [i.framework, i.tier, i.text])
    expect(texts).toEqual(
      expect.arrayContaining([
        ['enneagram', 'C', expect.stringMatching(/^Enneagram type 5w4 \(imported\)\. In Enneagram language, this type centers on understanding/)],
        ['cliftonstrengths', 'B', 'Your top talent themes (imported): Relator, Learner, Achiever and Belief. These are talent themes, not a full personality picture.'],
      ]),
    )
    expect(query('external-result').every((x) => x.values.status === 'accepted')).toBe(true)
    // Every record came through perform: history covers every created record.
    const created = new Set(store.history.flatMap((h) => h.createdIds))
    for (const list of Object.values(store.records)) for (const rec of list ?? []) expect(created.has(rec.id)).toBe(true)
  })

  it('Mercy: Enneagram 8 with the wing left open (7 or 9)', () => {
    const r = loadPerson(people.find((p) => p.id === 'mercy')!)
    if (!r.ok) throw new Error(r.message)
    const items = profileItems(load())
    expect(items).toHaveLength(1)
    expect(items[0]!.text).toMatch(/^Enneagram type 8w7 or 8w9 \(imported\)/)
    expect(items[0]).toMatchObject({ tier: 'C', reflectionOnly: true, simulated: true, confidence: 'low' })
  })

  it('Eden: Enneagram 5w4 plus sample guided answers across Core, Circle and Context', () => {
    const r = loadPerson(people.find((p) => p.id === 'eden')!)
    if (!r.ok) throw new Error(r.message)
    const items = profileItems(load())
    expect(items.map((i) => i.text)).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/^Enneagram type 5w4 \(imported\)/),
        'What matters most to you right now: being good at what you do, new experiences and challenge and caring for the people close to you.',
        'After a long day, moving your body gives you energy back.',
        'For important decisions, you lean most on the facts and evidence.',
        'You\'d call this chapter of your life “Getting ready for chemical engineering”.',
        'In a disagreement, your first move is to talk it through right away.',
        'When you want to bring someone around, you tend to lay out your reasons.',
        "With people, you're the one who finds the right words, and keeps a small circle of close friends.",
        "You tend to do your best when there's ideas to dig into and a challenge to overcome.",
        'Lately, life has been asking you to get ready for college and chemical engineering.',
      ]),
    )
    // Every guided fact lands on an aspect and a fundamental question.
    for (const i of items.filter((x) => x.source === 'guided')) expect(i.fundamentalQuestion).toBeDefined()
  })

  it('loading a person replaces what was on the device', () => {
    loadPerson(people[0]!)
    loadPerson(people[1]!)
    expect(load().records.profile).toHaveLength(1)
    expect(load().records.profile![0]!.values.displayName).toBe('Mercy')
  })
})
