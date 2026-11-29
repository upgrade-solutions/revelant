import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { productById, type ProductId } from '../content/copy'
import { sequenceForProduct } from '../content/guidedSequences'
import { profileItems } from '../domain/profileView'
import { useStore } from '../store/useStore'
import { Bloom } from '../ui/Bloom'
import { Card, EmptyState } from '../ui/Card'
import { ItemCard } from '../ui/ItemCard'
import { GuidedThread } from './guided/GuidedThread'
import { YourQuestions } from './aspects/YourQuestions'
import { productAspects } from '../content/aspects'

const dimensionOf: Record<ProductId, string> = { core: 'within', circle: 'between', context: 'around', course: 'through' }

/** A product tab: its guided sequence, plus what else is on the map for its dimension. */
export function ProductPage({ id }: { id: ProductId }) {
  const p = productById[id]
  const store = useStore()
  const items = useMemo(() => profileItems(store), [store])
  const others = items.filter((i) => i.dimension === dimensionOf[id] && i.source !== 'guided')
  const strengths = items.filter((i) => i.framework === 'via' || i.framework === 'cliftonstrengths')
  const aspects = productAspects[id]
  const sequence = sequenceForProduct(id)

  return (
    <main className="screen stack">
      <header className="product-header">
        <Bloom size={40} variant={id} />
        <div>
          <h1>{p.name}</h1>
          <p className="eyebrow" style={{ color: p.ink }}>
            {p.dimension}
          </p>
        </div>
      </header>
      <p className="lead">{p.answers}</p>

      {id === 'core' && (
        <Card>
          <h2 className="card-title">Signature strengths</h2>
          {strengths.length ? (
            <div className="stack-sm">
              {strengths.map((s) => (
                <ItemCard key={s.id} item={s} />
              ))}
            </div>
          ) : (
            <EmptyState title="No strengths yet">
              <Link to="/import">Import your strengths</Link> from VIA or CliftonStrengths.
            </EmptyState>
          )}
        </Card>
      )}

      <GuidedThread sequence={sequence} />

      {aspects && <YourQuestions aspects={aspects} items={items} sequence={sequence} />}

      {!aspects && others.length > 0 && (
        <Card>
          <h2 className="card-title">Also on your map</h2>
          <div className="stack-sm">
            {others.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </Card>
      )}

      <details className="about">
        <summary>About this</summary>
        <p>
          {p.dimension} is the {p.formal.toLowerCase()} dimension: {p.question.toLowerCase()} The questions here are
          original reflection prompts, not a validated measure, so what you tell us is shown as your own description,
          with no evidence tier.
        </p>
      </details>
    </main>
  )
}
