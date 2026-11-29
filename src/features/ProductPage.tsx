import { useMemo } from 'react'
import { productById, type ProductId } from '../content/copy'
import { productAspects } from '../content/aspects'
import { sequenceForProduct } from '../content/guidedSequences'
import { profileItems } from '../domain/profileView'
import { useStore } from '../store/useStore'
import { Bloom } from '../ui/Bloom'
import { ProductDashboard } from './dashboard/ProductDashboard'
import { GuidedThread } from './guided/GuidedThread'

/** A product tab: its sub-dashboard of aspects, then its guided questions. */
export function ProductPage({ id }: { id: ProductId }) {
  const p = productById[id]
  const store = useStore()
  const items = useMemo(() => profileItems(store), [store])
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

      <ProductDashboard product={p} aspects={aspects} items={items} sequence={sequence} />

      <GuidedThread sequence={sequence} />

      <details className="about">
        <summary>About this</summary>
        <p>
          {p.dimension} is the {p.formal.toLowerCase()} dimension: {p.question.toLowerCase()} The questions here are
          original reflection prompts, not a validated measure, so what you tell us is shown as your own description,
          with no evidence tier.
        </p>
        {id === 'context' && (
          <p>
            State is your temporary condition; context is what surrounds you. Neither alone defines you: someone
            organized and deliberate when supported can turn rigid under extreme pressure.
          </p>
        )}
      </details>
    </main>
  )
}
