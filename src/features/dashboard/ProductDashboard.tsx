import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Product } from '../../content/copy'
import type { ProductAspects } from '../../content/aspects'
import type { Sequence } from '../../content/guidedSequences'
import { aspectViews, explored, type AspectView } from '../../domain/portrait'
import type { ProfileItem } from '../../domain/profileView'
import { AspectPetals } from '../../ui/AspectPetals'
import { ItemCard } from '../../ui/ItemCard'
import { ScoreBars } from '../../ui/ScoreBars'

/**
 * A product's sub-dashboard: a quote-like portrait, a visual of how explored
 * each aspect is, quick-view tiles per aspect, and the selected aspect's detail.
 */
export function ProductDashboard({
  product,
  aspects,
  items,
  sequence,
}: {
  product: Product
  aspects: ProductAspects
  items: ProfileItem[]
  sequence: Sequence
}) {
  const views = aspectViews(aspects, items)
  const withData = views.filter((v) => v.line)
  const [selected, setSelected] = useState<string | undefined>(undefined)
  const current = views.find((v) => v.aspect.id === selected)
  const toggle = (id: string) => setSelected((s) => (s === id ? undefined : id))
  const pair = views.length === 2

  return (
    <>
      <section className="portrait" aria-labelledby={`portrait-${product.id}`}>
        <p className="eyebrow portrait-eyebrow" style={{ color: product.color }} id={`portrait-${product.id}`}>
          {product.name} at a glance
        </p>
        {withData.length ? (
          <ul className="portrait-lines">
            {withData.map((v) => (
              <li key={v.aspect.id}>
                <blockquote className={v.line!.reflection ? 'portrait-reflection' : ''}>“{v.line!.text}”</blockquote>
                <span className="portrait-source">
                  {v.aspect.name} · {v.line!.source}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="portrait-empty">
            Your {product.dimension.toLowerCase()} portrait fills in as you answer questions and bring in results.
          </p>
        )}
      </section>

      {pair ? (
        <div className="versus" role="group" aria-label={`${views[0]!.aspect.name} and ${views[1]!.aspect.name}`}>
          {views.map((v, i) => (
            <AspectTile
              key={v.aspect.id}
              view={v}
              product={product}
              sequence={sequence}
              caption={aspects.pairLabels?.[i]}
              selected={selected === v.aspect.id}
              onSelect={toggle}
            />
          ))}

        </div>
      ) : (
        <>
          <AspectPetals
            color={product.color}
            selected={selected}
            onSelect={toggle}
            petals={views.map((v) => ({ id: v.aspect.id, label: v.aspect.name, explored: explored(v) }))}
          />
          <div className="tiles aspect-tiles">
            {views.map((v) => (
              <AspectTile key={v.aspect.id} view={v} product={product} sequence={sequence} selected={selected === v.aspect.id} onSelect={toggle} />
            ))}
          </div>
        </>
      )}

      {current && <AspectDetail view={current} aspects={aspects} product={product} sequence={sequence} onClose={() => setSelected(undefined)} />}
    </>
  )
}

function AspectTile({
  view,
  product,
  sequence,
  selected,
  onSelect,
  caption,
}: {
  view: AspectView
  product: Product
  sequence: Sequence
  selected: boolean
  onSelect: (id: string) => void
  /** For a two-aspect product: how this side reads ("how you relate"). */
  caption?: string
}) {
  const prompts = sequence.questions.filter((q) => q.aspect === view.aspect.id).length
  const n = explored(view)
  return (
    <button
      type="button"
      className={`aspect-tile ${selected ? 'aspect-tile-on' : ''}`}
      style={{ background: view.line ? product.tint : undefined, borderColor: selected ? product.ink : undefined }}
      aria-expanded={selected}
      onClick={() => onSelect(view.aspect.id)}
    >
      {caption && <span className="aspect-tile-caption">{caption}</span>}
      <span className="aspect-tile-head">
        <span className="aspect-tile-name">{view.aspect.name}</span>
        <span className="explored" aria-label={`${view.items.length} on your map`}>
          {[1, 2, 3].map((i) => (
            <span key={i} className={i <= n ? 'dot dot-on' : 'dot'} style={i <= n ? { background: product.ink, borderColor: product.ink } : undefined} />
          ))}
        </span>
      </span>
      {view.scores.length > 0 && <ScoreBars scores={view.scores.slice(0, 4)} color={product.color} compact />}
      {view.line && view.line.fromScores && view.scores.length ? null : view.line ? (
        <span className={`aspect-tile-line ${view.line.reflection ? 'portrait-reflection' : ''}`}>{view.line.text}</span>
      ) : (
        <span className="aspect-tile-empty">{prompts ? `Not explored yet · ${prompts} question${prompts > 1 ? 's' : ''} below` : 'Not explored yet'}</span>
      )}
    </button>
  )
}

function AspectDetail({
  view,
  aspects,
  product,
  sequence,
  onClose,
}: {
  view: AspectView
  aspects: ProductAspects
  product: Product
  sequence: Sequence
  onClose: () => void
}) {
  const questions = aspects.questions.filter((q) => q.aspect === view.aspect.id)
  const unanswered = view.items.filter((i) => !questions.some((q) => q.id === i.fundamentalQuestion))
  return (
    <section className="card aspect-detail" aria-labelledby={`detail-${view.aspect.id}`} style={{ borderColor: product.ink }}>
      <div className="row-between">
        <h2 id={`detail-${view.aspect.id}`} className="card-title" style={{ color: product.ink }}>
          {view.aspect.name}
        </h2>
        <button type="button" className="link-quiet" onClick={onClose}>
          Close
        </button>
      </div>
      <p className="muted small">{view.aspect.definition}</p>
      {aspects.provisional && <p className="muted small">Provisional: {product.name}'s aspects aren't settled yet.</p>}

      {view.scores.length > 0 && <ScoreBars scores={view.scores} color={product.color} />}

      {questions.map((q) => {
        const answers = view.items.filter((i) => i.fundamentalQuestion === q.id && !(i.kind === 'score' && !i.reflectionOnly))
        const prompts = sequence.questions.filter((g) => g.leadsTo === q.id).length
        return (
          <section key={q.id} className="fq">
            <h3 className="fq-question">{q.text}</h3>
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

      {questions.length === 0 &&
        (unanswered.filter((i) => i.kind === 'fact').length ? (
          <div className="stack-xs">
            {unanswered
              .filter((i) => i.kind === 'fact')
              .map((i) => (
                <ItemCard key={i.id} item={i} compact />
              ))}
          </div>
        ) : (
          <p className="fq-empty">Nothing here yet.</p>
        ))}

      <Link to="/profile" className="link-quiet">
        See it on your whole profile
      </Link>
    </section>
  )
}
