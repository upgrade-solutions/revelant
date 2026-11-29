import { circleAspects, contextAspects, coreAspects, fundamentalQuestions, productAspects, questionById } from './aspects'
import { sequences, sequenceById, type Answer } from './guidedSequences'
import { importSamples } from './importSamples'
import { mapImport } from './importMapping'
import structure from '../../dna/revelant.structure.json'

const dnaEnum = (entity: string, attr: string) =>
  (structure.entities.find((e) => e.id === entity)!.attributes.find((a) => a.name === attr) as { values: string[] }).values

describe('aspects and fundamental questions', () => {
  it('match the DNA enums', () => {
    expect(fundamentalQuestions.map((q) => q.id).sort()).toEqual([...dnaEnum('profile-fact', 'fundamentalQuestion')].sort())
    for (const a of [...coreAspects.aspects, ...circleAspects.aspects, ...contextAspects.aspects]) {
      expect(dnaEnum('profile-fact', 'component')).toContain(a.id)
    }
  })

  it('every guided question connects to one of its product’s aspects (and, where defined, a fundamental question on that aspect)', () => {
    for (const seq of sequences) {
      const pa = productAspects[seq.product]
      const ids = pa.aspects.map((a) => a.id)
      for (const q of seq.questions) {
        expect(ids, `${seq.id} / ${q.id}`).toContain(q.aspect)
        if (pa.questions.length) {
          expect(q.leadsTo, q.id).toBeDefined()
          expect(questionById[q.leadsTo!].aspect, q.id).toBe(q.aspect)
        }
      }
    }
  })

  it('every fundamental question has a guided question leading to it', () => {
    const led = new Set(sequences.flatMap((s) => s.questions.map((q) => q.leadsTo)).filter(Boolean))
    for (const q of fundamentalQuestions) expect(led, q.id).toContain(q.id)
  })

  it('answering everything yields a fact for every fundamental question, on its aspect', () => {
    const byId = { 'within-what-matters': coreAspects, 'between-how-i-connect': circleAspects, 'around-your-season': contextAspects }
    for (const [id, pa] of Object.entries(byId)) {
      const seq = sequenceById[id]!
      const answers: Record<string, Answer> = {}
      for (const q of seq.questions) {
        answers[q.id] =
          q.type.kind === 'scale' ? { rating: 3 } : q.type.kind === 'text' ? { text: 'something true' } : { choices: [q.options![0]!.id] }
      }
      const facts = seq.facts(answers)
      const covered = new Set(facts.map((f) => f.fundamentalQuestion))
      for (const q of pa.questions) expect(covered, q.id).toContain(q.id)
      for (const f of facts) expect(f.component).toBe(questionById[f.fundamentalQuestion!].aspect)
    }
  })

  it('imports land on an aspect and a fundamental question', () => {
    for (const s of importSamples) {
      const m = mapImport(s.file)
      if (!m.ok) continue
      for (const step of m.steps) {
        const fq = step.input.fundamentalQuestion
        expect(fq, s.id).toBeDefined()
        expect(step.input.component).toBe(questionById[fq!].aspect)
      }
    }
  })
})
