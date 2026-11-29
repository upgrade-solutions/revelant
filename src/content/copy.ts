// Product and dimension copy (docs/model-notes.md, concept PDF p1).
export type ProductId = 'core' | 'circle' | 'context' | 'course'

export type Product = {
  id: ProductId
  name: string
  /** User-facing dimension word. */
  dimension: 'Within' | 'Between' | 'Around' | 'Through'
  /** Formal name, for "about this" disclosures only. */
  formal: string
  question: string
  answers: string
  color: string
  tint: string
  ink: string
}

export const products: Product[] = [
  {
    id: 'core',
    name: 'Core',
    dimension: 'Within',
    formal: 'Intrapersonal',
    question: 'What is happening within me?',
    answers: 'What am I like? My mix, my ranges, my strengths.',
    color: 'var(--core)',
    tint: 'var(--core-tint)',
    ink: 'var(--core-ink)',
  },
  {
    id: 'circle',
    name: 'Circle',
    dimension: 'Between',
    formal: 'Interpersonal',
    question: 'How do I relate to others?',
    answers: 'How do I relate? My people, how they see me, how I repair.',
    color: 'var(--circle)',
    tint: 'var(--circle-tint)',
    ink: 'var(--circle-ink)',
  },
  {
    id: 'context',
    name: 'Context',
    dimension: 'Around',
    formal: 'Contextual',
    question: 'How do my circumstances and I meet?',
    answers: 'How do my circumstances and I meet? My season and my signature.',
    color: 'var(--context)',
    tint: 'var(--context-tint)',
    ink: 'var(--context-ink)',
  },
  {
    id: 'course',
    name: 'Course',
    dimension: 'Through',
    formal: 'Developmental',
    question: 'How am I growing over time?',
    answers: 'How am I growing? My trail, my summits, my rest stops.',
    color: 'var(--course)',
    tint: 'var(--course-tint)',
    ink: 'var(--course-ink)',
  },
]

export const productById = Object.fromEntries(products.map((p) => [p.id, p])) as Record<ProductId, Product>

export const promise = 'Get to know yourself across four dimensions, at your own pace.'
export const hikingFraming =
  'Think of it as a trail: you set the pace, take rest stops, and pick your own summits.'
export const notice =
  'Revelant is for self-understanding and coaching, not therapy. Your data stays on this device and you can erase it any time.'
export const notCrisisService =
  "Revelant isn't a crisis service. If you're in danger or thinking about harming yourself, you'll find help under “Need help now?”"
