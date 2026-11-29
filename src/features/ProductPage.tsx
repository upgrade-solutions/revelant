import { productById, type ProductId } from '../content/copy'
import { Bloom } from '../ui/Bloom'
import { Card, EmptyState } from '../ui/Card'

/** Shell for each product tab until its phase fills it in. */
export function ProductPage({ id }: { id: ProductId }) {
  const p = productById[id]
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
      <Card>
        <EmptyState title="Nothing here yet">This part of the trail is still being built.</EmptyState>
      </Card>
      <details className="about">
        <summary>About this</summary>
        <p>
          {p.dimension} is the {p.formal.toLowerCase()} dimension: {p.question.toLowerCase()}
        </p>
      </details>
    </main>
  )
}
