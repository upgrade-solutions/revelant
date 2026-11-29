// docs/content/guided-sequences.md: original reflection prompts, not validated
// measures. Facts derived from them are self-description with no evidence tier.
import type { ProductId } from './copy'
import type { ProfileFactValues } from '../dna/generated'
import type { AspectId, FundamentalQuestionId } from './aspects'

export type Dimension = 'within' | 'between' | 'around' | 'through'

export type AnswerType =
  | { kind: 'single' }
  | { kind: 'multi'; max: number }
  | { kind: 'scale'; low: string; high: string }
  | { kind: 'text'; max: number }

export type Option = { id: string; label: string }

export type Question = {
  id: string
  text: string
  type: AnswerType
  options?: Option[]
  /** The aspect (DNA component) this question builds; every question has one (docs/content/aspects.md). */
  aspect: AspectId
  /** The fundamental question this helps answer (Core and Circle; docs/content/aspects.md). */
  leadsTo?: FundamentalQuestionId
}

/** One answer as stored on a guided-answer record. */
export type Answer = {
  choices?: string[]
  rating?: number
  text?: string
  skipped?: boolean
}

export type FactDraft = {
  statement: string
  dimension: NonNullable<ProfileFactValues['dimension']>
  layer: NonNullable<ProfileFactValues['layer']>
  component: NonNullable<ProfileFactValues['component']>
  confidence: NonNullable<ProfileFactValues['confidence']>
  fundamentalQuestion?: FundamentalQuestionId
}

export type Sequence = {
  id: string
  dimension: Dimension
  product: ProductId
  title: string
  intro: string
  questions: Question[]
  /** The fact templates: every fact whose answers are present. */
  facts: (answers: Record<string, Answer>) => FactDraft[]
}

export const GUIDED_FRAMEWORK = 'Revelant guided reflection'

// ---------- helpers ----------

const lowerFirst = (s: string) => (s ? s[0]!.toLowerCase() + s.slice(1) : s)
const trimEnd = (s: string) => s.trim().replace(/[.!\s]+$/, '')

/** "a", "a and b", "a, b and c" (or "or"). */
export function listOf(items: string[], conj: 'and' | 'or' = 'and'): string {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} ${conj} ${items.at(-1)}`
}

function makeReader(questions: Question[], answers: Record<string, Answer>) {
  const byId = new Map(questions.map((q) => [q.id, q]))
  const given = (id: string) => {
    const a = answers[id]
    return a && !a.skipped ? a : undefined
  }
  return {
    labels(id: string): string[] | undefined {
      const a = given(id)
      const q = byId.get(id)
      if (!a?.choices?.length || !q?.options) return undefined
      return a.choices.map((c) => q.options!.find((o) => o.id === c)?.label ?? c)
    },
    choice(id: string): string | undefined {
      return given(id)?.choices?.[0]
    },
    rating(id: string): number | undefined {
      return given(id)?.rating
    },
    text(id: string): string | undefined {
      const t = given(id)?.text?.trim()
      return t ? trimEnd(t) : undefined
    },
  }
}

const scale = (low: string, high: string): AnswerType => ({ kind: 'scale', low, high })
const TEXT: AnswerType = { kind: 'text', max: 140 }
const SINGLE: AnswerType = { kind: 'single' }
const opts = (pairs: [string, string][]): Option[] => pairs.map(([id, label]) => ({ id, label }))

// ---------- Within · Core ----------

const withinQuestions: Question[] = [
  {
    id: 'wm-values', aspect: 'values',
    text: 'Which of these matter most to you right now?',
    type: { kind: 'multi', max: 3 },
    leadsTo: 'what-matters-to-me',
    options: opts([
      ['self-direction', 'Choosing my own path'],
      ['stimulation', 'New experiences and challenge'],
      ['enjoyment', 'Enjoying life'],
      ['achievement', 'Being good at what I do'],
      ['influence', 'Having influence and resources'],
      ['security', 'Safety and stability'],
      ['harmony', 'Getting along and meeting expectations'],
      ['tradition', 'Honoring my traditions or faith'],
      ['care', 'Caring for the people close to me'],
      ['fairness', 'Fairness and caring for the wider world'],
    ]),
  },
  { id: 'wm-autonomy', aspect: 'motivations', text: 'Lately, how free do you feel to make your own choices?', type: scale('Not at all', 'Completely') , leadsTo: 'what-drives-me' },
  { id: 'wm-competence', aspect: 'motivations', text: 'Lately, how capable do you feel at the things you do?', type: scale('Not at all', 'Completely') , leadsTo: 'what-drives-me' },
  { id: 'wm-relatedness', aspect: 'motivations', text: 'Lately, how connected do you feel to people who matter to you?', type: scale('Not at all', 'Completely') , leadsTo: 'what-drives-me' },
  {
    id: 'wm-energy', aspect: 'dispositions',
    text: 'After a long day, what gives you energy back?',
    type: SINGLE,
    leadsTo: 'what-am-i-like',
    options: opts([
      ['alone', 'Time on my own'],
      ['people', 'Time with people'],
      ['hands', 'Making or fixing something'],
      ['learning', 'Learning something'],
      ['moving', 'Moving my body'],
      ['resting', 'Just resting'],
    ]),
  },
  {
    id: 'wm-decide', aspect: 'cognition',
    text: 'When you have an important decision to make, what do you lean on most?',
    type: SINGLE,
    leadsTo: 'how-do-i-see-the-world',
    options: opts([
      ['evidence', 'The facts and evidence'],
      ['gut', 'My gut feeling'],
      ['people', 'How it affects the people involved'],
      ['principles', 'What fits my principles'],
      ['experience', 'What has worked before'],
    ]),
  },
  {
    id: 'wm-chapter', aspect: 'identity',
    text: 'If this season of your life were a book chapter, what would you call it?',
    type: TEXT,
    leadsTo: 'who-am-i',
  },
]

const needNames: Record<string, string> = {
  'wm-autonomy': 'free to choose',
  'wm-competence': 'capable',
  'wm-relatedness': 'connected',
}

// ---------- Between · Circle ----------

const betweenQuestions: Question[] = [
  {
    id: 'bc-closeness', aspect: 'interpersonal-orientation',
    text: 'When someone starts getting close to you, you usually…',
    type: SINGLE,
    leadsTo: 'how-do-i-handle-closeness',
    options: opts([
      ['lean-in', 'Lean in'],
      ['need-space', 'Like it, but need some space too'],
      ['hold-back', "Hold back until I'm sure"],
      ['depends', 'It depends a lot on the person'],
    ]),
  },
  {
    id: 'bc-conflict', aspect: 'interpersonal-orientation',
    text: 'In a disagreement, your first move is usually to…',
    type: SINGLE,
    leadsTo: 'how-do-i-handle-conflict',
    options: opts([
      ['talk-now', 'Talk it through right away'],
      ['pause', 'Take time before talking'],
      ['smooth', 'Smooth it over'],
      ['stand', 'Stand my ground'],
      ['quiet', 'Go quiet'],
    ]),
  },
  { id: 'bc-repair', aspect: 'interpersonal-orientation', text: 'After a conflict, how easy is it for you to repair things?', type: scale('Very hard', 'Very easy') , leadsTo: 'how-do-i-handle-conflict' },
  {
    id: 'bc-cared-for', aspect: 'interpersonal-orientation',
    text: 'You feel most cared for when someone…',
    type: { kind: 'multi', max: 2 },
    leadsTo: 'how-do-i-relate',
    options: opts([
      ['time', 'Makes time for me'],
      ['words', 'Tells me what they appreciate'],
      ['help', 'Helps with something practical'],
      ['listens', 'Listens without trying to fix it'],
      ['remembers', 'Remembers the small things'],
    ]),
  },
  {
    id: 'bc-influence', aspect: 'behavioral-expression',
    text: 'When you want to bring someone around to your view, you usually…',
    type: SINGLE,
    leadsTo: 'how-do-i-communicate',
    options: opts([
      ['reasons', 'Lay out my reasons'],
      ['story', 'Tell a story or an example'],
      ['feelings', 'Say how I feel about it'],
      ['questions', 'Ask questions until we get there'],
      ['example', 'Show them by doing it'],
      ['space', 'Give them space to decide'],
    ]),
  },
  {
    id: 'bc-group', aspect: 'behavioral-expression',
    text: 'In a group, you often find yourself…',
    type: { kind: 'multi', max: 2 },
    leadsTo: 'how-do-i-act-in-groups',
    options: opts([
      ['leading', 'Taking the lead'],
      ['connecting', 'Connecting people'],
      ['doing', 'Getting things done'],
      ['questioning', 'Questioning the plan'],
      ['peace', 'Keeping the peace'],
      ['watching', 'Watching before joining in'],
    ]),
  },
  {
    id: 'bc-story', aspect: 'interpersonal-orientation',
    text: 'Finish the sentence: “With people, I’m the one who…”',
    type: TEXT,
    leadsTo: 'how-do-i-relate',
  },
]

// Option labels are first person; facts speak to "you".
const toYou = (s: string) =>
  s
    .replace(/\bI'm\b/g, "you're")
    .replace(/\bI\b/g, 'you')
    .replace(/\bme\b/g, 'you')
    .replace(/\bmy\b/g, 'your')

// ---------- Around · Context ----------

const aroundQuestions: Question[] = [
  {
    id: 'as-season', aspect: 'context', leadsTo: 'what-am-i-responding-to',
    text: 'Which best describes your season right now?',
    type: SINGLE,
    options: opts([
      ['building', 'Building something'],
      ['steady', 'Steady'],
      ['stretched', 'Stretched thin'],
      ['starting-over', 'Starting over'],
      ['recovering', 'Recovering'],
      ['exploring', 'Exploring'],
    ]),
  },
  {
    id: 'as-best', aspect: 'context', leadsTo: 'when-do-my-tendencies-shift',
    text: 'You tend to be at your best when there’s…',
    type: { kind: 'multi', max: 2 },
    options: opts([
      ['duty', 'Clear work to do'],
      ['intellect', 'Ideas to dig into'],
      ['adversity', 'A challenge to overcome'],
      ['positivity', 'Warmth and good news'],
      ['sociality', 'People around'],
      ['solitude', 'Quiet time on my own'],
    ]),
  },
  {
    id: 'as-hard', aspect: 'context', leadsTo: 'when-do-my-tendencies-shift',
    text: 'Situations that bring out your hardest side usually have…',
    type: { kind: 'multi', max: 2 },
    options: opts([
      ['duty', 'Too many demands'],
      ['negativity', 'Tension or criticism'],
      ['deception', 'Hidden agendas'],
      ['adversity', 'Things going wrong'],
      ['sociality', 'Too many people'],
      ['solitude', 'Too much time alone'],
    ]),
  },
  { id: 'as-rest', aspect: 'state', leadsTo: 'what-is-happening-now', text: 'How rested do you feel this season?', type: scale('Running on empty', 'Well rested') },
  {
    id: 'as-pressure',
    aspect: 'context',
    leadsTo: 'how-does-my-environment-shape-me',
    text: 'When the pressure around you gets heavy, you tend to become more…',
    type: SINGLE,
    options: opts([
      ['focused', 'Focused and decisive'],
      ['rigid', 'Rigid or perfectionistic'],
      ['scattered', 'Scattered'],
      ['withdrawn', 'Withdrawn'],
      ['short', 'Short with people'],
      ['steady', 'About the same as usual'],
    ]),
  },
  { id: 'as-story', aspect: 'context', leadsTo: 'what-am-i-responding-to', text: 'What has life been asking of you lately?', type: TEXT },
]

const pressureWords: Record<string, string> = {
  focused: 'focused and decisive',
  rigid: 'rigid or perfectionistic',
  scattered: 'scattered',
  withdrawn: 'withdrawn',
  short: 'short with people',
}

const restWords = ['running on empty', 'low on rest', 'somewhat rested', 'fairly rested', 'well rested']

// ---------- Through · Course ----------

const throughQuestions: Question[] = [
  {
    id: 'tp-where', aspect: 'motivations',
    text: 'Where would you most like to grow right now?',
    type: SINGLE,
    options: opts([
      ['within', 'Understanding myself'],
      ['between', 'How I relate to people'],
      ['around', 'How I handle my circumstances'],
    ]),
  },
  {
    id: 'tp-direction', aspect: 'motivations',
    text: 'Is that more about…',
    type: SINGLE,
    options: opts([
      ['inward', 'Reading what comes at me more clearly'],
      ['outward', 'Responding in ways that land the way I mean'],
    ]),
  },
  { id: 'tp-switchback', aspect: 'identity', text: 'Think of a hard stretch you came through. What helped you get through it?', type: TEXT },
  {
    id: 'tp-pace', aspect: 'motivations',
    text: 'What pace of growth suits you?',
    type: SINGLE,
    options: opts([
      ['steady', 'Slow and steady'],
      ['bursts', 'Short bursts'],
      ['flexible', 'When life allows'],
    ]),
  },
]

const growWhere: Record<string, string> = {
  within: 'Within: understanding yourself',
  between: 'Between: how you relate to people',
  around: 'Around: how you handle your circumstances',
}
const growHow: Record<string, string> = { inward: 'reading what comes at you', outward: 'how you respond' }
const paceWords: Record<string, string> = { steady: 'slow and steady', bursts: 'short-burst', flexible: 'flexible' }

// ---------- sequences ----------

export const sequences: Sequence[] = [
  {
    id: 'within-what-matters',
    dimension: 'within',
    product: 'core',
    title: 'What matters to you',
    intro: 'Seven quick questions about what you’re like, what drives you, what matters to you, how you decide, and who you are.',
    questions: withinQuestions,
    facts(answers) {
      const r = makeReader(withinQuestions, answers)
      const out: FactDraft[] = []
      const values = r.labels('wm-values')
      if (values) {
        out.push({
          statement: `What matters most to you right now: ${listOf(values.map((v) => toYou(lowerFirst(v))))}.`,
          dimension: 'within', layer: 'adaptation', component: 'values', fundamentalQuestion: 'what-matters-to-me', confidence: 'medium',
        })
      }
      const needs = (['wm-autonomy', 'wm-competence', 'wm-relatedness'] as const).map((id) => [id, r.rating(id)] as const)
      if (needs.every(([, v]) => v !== undefined)) {
        const lowest = [...needs].sort((a, b) => a[1]! - b[1]!)[0]!
        out.push({
          statement:
            lowest[1]! <= 2
              ? `Lately, feeling ${needNames[lowest[0]]} is the need that feels least met.`
              : 'Your needs for choice, capability and connection feel fairly well met lately.',
          dimension: 'within', layer: 'adaptation', component: 'motivations', fundamentalQuestion: 'what-drives-me', confidence: 'low',
        })
      }
      const energy = r.labels('wm-energy')?.[0]
      if (energy) {
        out.push({
          statement: `After a long day, ${toYou(lowerFirst(energy))} gives you energy back.`,
          dimension: 'within', layer: 'trait', component: 'dispositions', fundamentalQuestion: 'what-am-i-like', confidence: 'medium',
        })
      }
      const decide = r.labels('wm-decide')?.[0]
      if (decide) {
        out.push({
          statement: `For important decisions, you lean most on ${toYou(lowerFirst(decide))}.`,
          dimension: 'within', layer: 'adaptation', component: 'cognition', fundamentalQuestion: 'how-do-i-see-the-world', confidence: 'medium',
        })
      }
      const chapter = r.text('wm-chapter')
      if (chapter) {
        out.push({
          statement: `You'd call this chapter of your life “${chapter}”.`,
          dimension: 'within', layer: 'narrative', component: 'identity', fundamentalQuestion: 'who-am-i', confidence: 'medium',
        })
      }
      return out
    },
  },
  {
    id: 'between-how-i-connect',
    dimension: 'between',
    product: 'circle',
    title: 'How you connect',
    intro: 'Seven questions about closeness, disagreement, feeling cared for, and how you show up with people.',
    questions: betweenQuestions,
    facts(answers) {
      const r = makeReader(betweenQuestions, answers)
      const out: FactDraft[] = []
      const close = r.choice('bc-closeness')
      if (close) {
        const phrase =
          close === 'depends' ? 'find it depends a lot on the person' : toYou(lowerFirst(r.labels('bc-closeness')![0]!))
        out.push({
          statement: `When someone gets close, you tend to ${phrase}.`,
          dimension: 'between', layer: 'adaptation', component: 'interpersonal-orientation', fundamentalQuestion: 'how-do-i-handle-closeness', confidence: 'medium',
        })
      }
      const conflict = r.labels('bc-conflict')?.[0]
      if (conflict) {
        const repair = r.rating('bc-repair')
        let statement = `In a disagreement, your first move is to ${toYou(lowerFirst(conflict))}.`
        if (repair !== undefined && repair <= 2) statement += ' Repair afterward can feel hard, which makes it a well-worn place to grow.'
        if (repair !== undefined && repair >= 4) statement += ' Repair comes fairly easily to you.'
        out.push({ statement, dimension: 'between', layer: 'adaptation', component: 'interpersonal-orientation', fundamentalQuestion: 'how-do-i-handle-conflict', confidence: 'medium' })
      }
      const cared = r.labels('bc-cared-for')
      if (cared) {
        out.push({
          statement: `You feel most cared for when someone ${listOf(cared.map((c) => toYou(lowerFirst(c))), 'or')}.`,
          dimension: 'between', layer: 'adaptation', component: 'interpersonal-orientation', fundamentalQuestion: 'how-do-i-relate', confidence: 'medium',
        })
      }
      const influence = r.labels('bc-influence')?.[0]
      if (influence) {
        out.push({
          statement: `When you want to bring someone around, you tend to ${toYou(lowerFirst(influence))}.`,
          dimension: 'between', layer: 'adaptation', component: 'behavioral-expression', fundamentalQuestion: 'how-do-i-communicate', confidence: 'medium',
        })
      }
      const group = r.labels('bc-group')
      if (group) {
        out.push({
          statement: `In a group, you often find yourself ${listOf(group.map((g) => toYou(lowerFirst(g))))}.`,
          dimension: 'between', layer: 'adaptation', component: 'behavioral-expression', fundamentalQuestion: 'how-do-i-act-in-groups', confidence: 'medium',
        })
      }
      const story = r.text('bc-story')
      if (story) {
        out.push({
          statement: `With people, you're the one who ${lowerFirst(story)}.`,
          dimension: 'between', layer: 'narrative', component: 'interpersonal-orientation', fundamentalQuestion: 'how-do-i-relate', confidence: 'medium',
        })
      }
      return out
    },
  },
  {
    id: 'around-your-season',
    dimension: 'around',
    product: 'context',
    title: 'Your season',
    intro: 'Six questions about how you are right now, what’s around you, and how your surroundings shape you.',
    questions: aroundQuestions,
    facts(answers) {
      const r = makeReader(aroundQuestions, answers)
      const out: FactDraft[] = []
      const season = r.labels('as-season')?.[0]
      if (season) {
        out.push({
          statement: `You'd describe this season as ${lowerFirst(season)}.`,
          dimension: 'around', layer: 'state', component: 'context', fundamentalQuestion: 'what-am-i-responding-to', confidence: 'medium',
        })
      }
      const best = r.labels('as-best')
      const hard = r.labels('as-hard')
      if (best || hard) {
        const fmt = (xs: string[]) => listOf(xs.map((x) => toYou(lowerFirst(x))))
        const statement =
          best && hard
            ? `You tend to do your best when there's ${fmt(best)}, and find it harder when there's ${fmt(hard)}.`
            : best
              ? `You tend to do your best when there's ${fmt(best)}.`
              : `You tend to find it harder when there's ${fmt(hard!)}.`
        out.push({
          statement,
          dimension: 'around', layer: 'trait', component: 'context', fundamentalQuestion: 'when-do-my-tendencies-shift', confidence: 'low',
        })
      }
      const pressure = r.choice('as-pressure')
      if (pressure) {
        out.push({
          statement:
            pressure === 'steady'
              ? 'When the pressure around you gets heavy, you tend to stay about the same as usual.'
              : `When the pressure around you gets heavy, you tend to become more ${pressureWords[pressure]}.`,
          dimension: 'around', layer: 'trait', component: 'context', fundamentalQuestion: 'how-does-my-environment-shape-me', confidence: 'medium',
        })
      }
      const rest = r.rating('as-rest')
      if (rest !== undefined) {
        out.push({
          statement: `You feel ${restWords[rest - 1]} this season.`,
          dimension: 'around', layer: 'state', component: 'state', fundamentalQuestion: 'what-is-happening-now', confidence: 'medium',
        })
      }
      const story = r.text('as-story')
      if (story) {
        out.push({
          statement: `Lately, life has been asking you to ${lowerFirst(story)}.`,
          dimension: 'around', layer: 'narrative', component: 'context', fundamentalQuestion: 'what-am-i-responding-to', confidence: 'medium',
        })
      }
      return out
    },
  },
  {
    id: 'through-your-path',
    dimension: 'through',
    product: 'course',
    title: 'Your path',
    intro: 'Four questions about where you’d like to grow and what has carried you before.',
    questions: throughQuestions,
    facts(answers) {
      const r = makeReader(throughQuestions, answers)
      const out: FactDraft[] = []
      const where = r.choice('tp-where')
      if (where) {
        const how = r.choice('tp-direction')
        out.push({
          statement: `You'd most like to grow in ${growWhere[where]}${how ? `, especially ${growHow[how]}` : ''}.`,
          dimension: 'through', layer: 'adaptation', component: 'motivations', confidence: 'medium',
        })
      }
      const helped = r.text('tp-switchback')
      if (helped) {
        out.push({
          statement: `When things got hard before, ${lowerFirst(helped)} helped you through.`,
          dimension: 'through', layer: 'narrative', component: 'identity', confidence: 'medium',
        })
      }
      const pace = r.choice('tp-pace')
      if (pace) {
        out.push({
          statement: `A ${paceWords[pace]} pace suits your growth.`,
          dimension: 'through', layer: 'adaptation', component: 'motivations', confidence: 'medium',
        })
      }
      return out
    },
  },
]

export const sequenceById = Object.fromEntries(sequences.map((s) => [s.id, s])) as Record<string, Sequence>

export function sequenceForProduct(product: ProductId): Sequence {
  return sequences.find((s) => s.product === product)!
}
