import { aspectById, type ProductAspects } from '../../content/aspects'
import type { Sequence } from '../../content/guidedSequences'
import type { ProfileItem } from '../../domain/profileView'
import { Card } from '../../ui/Card'
import { ItemCard } from '../../ui/ItemCard'

/**
 * The product's fundamental questions, each with everything that helps answer
 * it so far, from every source side by side. This is where the guided
 * questions, imports and scores lead.
 */
export function YourQuestions({ aspects, items, sequence }: { aspects: ProductAspects; items: ProfileItem[]; sequence: Sequence }) {
  return (
    <Card>
      <h2 className="card-title">Your questions</h2>
      <p className="muted small">
        Everything you answer or bring in helps answer one of these. Sources stay side by side, never averaged.
      </p>
      <div className="fq-list">
        {aspects.questions.map((q) => {
          const answers = items.filter((i) => i.fundamentalQuestion === q.id)
          const prompts = sequence.questions.filter((g) => g.leadsTo === q.id).length
          const aspect = aspectById[q.aspect]
          return (
            <section key={q.id} className="fq" aria-labelledby={`fq-${q.id}`}>
              <h3 id={`fq-${q.id}`} className="fq-question">
                {q.text}
              </h3>
              <details className="fq-aspect">
                <summary>{aspect?.name}</summary>
                <p>{aspect?.definition}</p>
              </details>
              {answers.length ? (
                <div className="stack-xs">
                  {answers.map((i) => (
                    <ItemCard key={i.id} item={i} compact />
                  ))}
                </div>
              ) : (
                <p className="fq-empty">
                  Not answered yet.
                  {prompts > 0 && ` “${sequence.title}” has ${prompts === 1 ? 'a question' : `${prompts} questions`} for this.`}
                </p>
              )}
            </section>
          )
        })}
      </div>
    </Card>
  )
}
