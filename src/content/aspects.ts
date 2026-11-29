// docs/content/aspects.md: the aspects of Core and Circle, and the
// fundamental questions they answer. Every guided question, imported result
// and score says which fundamental question it helps answer, so answers lead
// somewhere. Ids match the DNA (`component`, `fundamentalQuestion`).
import type { ProfileFactValues } from '../dna/generated'
import type { ProductId } from './copy'

export type AspectId = NonNullable<ProfileFactValues['component']>
export type FundamentalQuestionId = NonNullable<ProfileFactValues['fundamentalQuestion']>
export type Layer = NonNullable<ProfileFactValues['layer']>

export type Aspect = {
  id: AspectId
  name: string
  definition: string
  /** Where the aspect sits on the four-layer grid. */
  layer: Layer
}

export type FundamentalQuestion = {
  id: FundamentalQuestionId
  text: string
  aspect: AspectId
}

export type ProductAspects = {
  product: ProductId
  /** The DNA dimension this product covers. */
  dimension: 'within' | 'between' | 'around' | 'through'
  aspects: Aspect[]
  questions: FundamentalQuestion[]
  /** Not yet defined by Tim: taken from the existing grid until they are. */
  provisional?: boolean
  /** For two-aspect products: how the pair reads side by side. */
  pairLabels?: [string, string]
}

export const coreAspects: ProductAspects = {
  product: 'core',
  dimension: 'within',
  aspects: [
    {
      id: 'dispositions',
      name: 'Dispositions',
      layer: 'trait',
      definition:
        'Relatively enduring tendencies in how a person thinks, feels, and behaves. Includes personality traits and temperament.',
    },
    {
      id: 'motivations',
      name: 'Motivations',
      layer: 'adaptation',
      definition:
        'Needs, drives, goals, desires, fears, and incentives that influence what a person pursues or avoids.',
    },
    {
      id: 'values',
      name: 'Values',
      layer: 'adaptation',
      definition: 'Principles, priorities, and desired outcomes that a person considers important.',
    },
    {
      id: 'cognition',
      name: 'Cognition',
      layer: 'adaptation',
      definition:
        'Characteristic patterns of attention, perception, interpretation, information processing, and decision-making.',
    },
    {
      id: 'identity',
      name: 'Identity',
      layer: 'narrative',
      definition:
        "A person's self-concept, personal narrative, sense of self, and understanding of their roles and characteristics.",
    },
  ],
  questions: [
    { id: 'what-am-i-like', text: 'What am I generally like?', aspect: 'dispositions' },
    { id: 'what-drives-me', text: 'What drives me?', aspect: 'motivations' },
    { id: 'what-matters-to-me', text: 'What matters to me?', aspect: 'values' },
    { id: 'how-do-i-see-the-world', text: 'How do I perceive and interpret the world?', aspect: 'cognition' },
    { id: 'who-am-i', text: 'Who do I believe I am?', aspect: 'identity' },
  ],
}

export const circleAspects: ProductAspects = {
  product: 'circle',
  dimension: 'between',
  pairLabels: ['how you relate', 'what others see'],
  aspects: [
    {
      id: 'interpersonal-orientation',
      name: 'Interpersonal orientation',
      layer: 'trait',
      definition:
        'Tendencies in relating to others, including attachment, trust, closeness, dominance, cooperation, affiliation, and conflict orientation.',
    },
    {
      id: 'behavioral-expression',
      name: 'Behavioral expression',
      layer: 'adaptation',
      definition: 'Observable patterns of action and communication, particularly in social and relational contexts.',
    },
  ],
  questions: [
    { id: 'how-do-i-relate', text: 'How do I form and maintain relationships?', aspect: 'interpersonal-orientation' },
    {
      id: 'how-do-i-handle-closeness',
      text: 'How do I respond to closeness, dependence, and vulnerability?',
      aspect: 'interpersonal-orientation',
    },
    { id: 'how-do-i-handle-conflict', text: 'How do I navigate disagreement and conflict?', aspect: 'interpersonal-orientation' },
    { id: 'how-do-i-communicate', text: 'How do I communicate and influence others?', aspect: 'behavioral-expression' },
    { id: 'how-do-i-act-in-groups', text: 'How do I tend to behave in groups?', aspect: 'behavioral-expression' },
  ],
}

// Context (Around · Contextual). State is the person's temporary condition;
// context is the surrounding circumstances. Neither alone defines personality:
// a conscientious person may be organized when supported and rigid under
// extreme pressure.
export const contextAspects: ProductAspects = {
  product: 'context',
  dimension: 'around',
  pairLabels: ['within you, for now', 'around you'],
  aspects: [
    {
      id: 'state',
      name: 'State',
      layer: 'state',
      definition:
        "Temporary conditions that influence a person's functioning, such as mood, emotional arousal, stress, energy, and momentary motivation.",
    },
    {
      id: 'context',
      name: 'Context',
      layer: 'adaptation',
      definition:
        'External circumstances, including relationships, culture, social roles, environmental demands, incentives, and life circumstances.',
    },
  ],
  questions: [
    { id: 'what-is-happening-now', text: 'What is happening within me right now?', aspect: 'state' },
    { id: 'what-am-i-responding-to', text: 'What circumstances am I responding to?', aspect: 'context' },
    { id: 'how-does-my-environment-shape-me', text: 'How does my environment influence my behavior?', aspect: 'context' },
    {
      id: 'when-do-my-tendencies-shift',
      text: 'Under what conditions do particular tendencies become more or less pronounced?',
      aspect: 'context',
    },
  ],
}

// Provisional: Course doesn't have agreed aspects yet. Until it does, it uses
// the components its guided questions already land on.
export const courseAspects: ProductAspects = {
  product: 'course',
  dimension: 'through',
  provisional: true,
  pairLabels: ['where you’re heading', 'what has carried you'],
  aspects: [
    { id: 'motivations', name: 'Growth direction', layer: 'adaptation', definition: 'Where you want to grow, in which direction, and at what pace.' },
    { id: 'identity', name: 'Growth story', layer: 'narrative', definition: 'What has carried you through hard stretches before.' },
  ],
  questions: [],
}

export const productAspects: Record<ProductId, ProductAspects> = {
  core: coreAspects,
  circle: circleAspects,
  context: contextAspects,
  course: courseAspects,
}

export const fundamentalQuestions: FundamentalQuestion[] = [
  ...coreAspects.questions,
  ...circleAspects.questions,
  ...contextAspects.questions,
]

export const questionById = Object.fromEntries(fundamentalQuestions.map((q) => [q.id, q])) as Record<
  FundamentalQuestionId,
  FundamentalQuestion
>

export const aspectById = Object.fromEntries(
  [...coreAspects.aspects, ...circleAspects.aspects, ...contextAspects.aspects].map((a) => [a.id, a]),
) as Partial<Record<AspectId, Aspect>>

/** The fundamental question an aspect answers, when it answers exactly one (all of Core). */
export function soleQuestionFor(aspect: string): FundamentalQuestionId | undefined {
  const qs = fundamentalQuestions.filter((q) => q.aspect === aspect)
  return qs.length === 1 ? qs[0]!.id : undefined
}
