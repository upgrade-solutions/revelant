// docs/content/imports.md: the revelant-import/v1 format and how each
// framework lands on the map. Every import is simulated in the prototype.
import type { ExternalResultValues, MapFactInput, MapScoreInput } from '../dna/generated'
import { listOf } from './guidedSequences'

export type Framework = NonNullable<ExternalResultValues['framework']>

export type ImportFile = {
  format: 'revelant-import/v1'
  simulated?: boolean
  note?: string
  framework: Framework
  provider?: string
  takenAt?: string
  summary: string
  scores?: { construct: string; value: number; scale?: '0-100' | '1-5' | '1-7' }[]
  /** `wing` may list more than one candidate when the person isn't sure (for example 8w7 or 8w9). */
  type?: { code: string; wing?: string | string[] | null; leanings?: Record<string, number> }
  themes?: string[]
  answers?: { instrument: string; items: { itemId: string; value: number }[] }
  qa?: { question: string; answer: string }[]
}

export const frameworkNames: Record<Framework, string> = {
  'big-five': 'Big Five',
  hexaco: 'HEXACO',
  'mbti-style': 'Four-letter type (MBTI-style)',
  enneagram: 'Enneagram',
  disc: 'DISC',
  cliftonstrengths: 'CliftonStrengths',
  via: 'VIA character strengths',
  attachment: 'Attachment style',
  other: 'Something else',
}

const frameworks = Object.keys(frameworkNames) as Framework[]

export type ParseResult = { ok: true; file: ImportFile } | { ok: false; message: string }

const NOT_IMPORT = "This file isn't in the Revelant import format, so nothing was imported."

/** Validate a revelant-import/v1 document (already JSON-parsed, or as text). */
export function parseImportFile(input: unknown): ParseResult {
  let data = input
  if (typeof input === 'string') {
    try {
      data = JSON.parse(input)
    } catch {
      return { ok: false, message: "We couldn't read this file. It isn't valid JSON, so nothing was imported." }
    }
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return { ok: false, message: NOT_IMPORT }
  const d = data as Record<string, unknown>
  if (d.format !== 'revelant-import/v1') return { ok: false, message: NOT_IMPORT }
  if (typeof d.framework !== 'string' || !frameworks.includes(d.framework as Framework)) {
    return { ok: false, message: "We don't recognize the test named in this file, so nothing was imported." }
  }
  if (typeof d.summary !== 'string' || !d.summary.trim()) return { ok: false, message: NOT_IMPORT }
  if (d.scores !== undefined) {
    if (!Array.isArray(d.scores) || d.scores.some((s) => typeof s?.construct !== 'string' || typeof s?.value !== 'number')) {
      return { ok: false, message: 'Some scores in this file are damaged, so nothing was imported.' }
    }
  }
  if (d.themes !== undefined && (!Array.isArray(d.themes) || d.themes.some((t) => typeof t !== 'string'))) {
    return { ok: false, message: 'The list of themes in this file is damaged, so nothing was imported.' }
  }
  if (d.type !== undefined && (typeof d.type !== 'object' || d.type === null || typeof (d.type as { code?: unknown }).code !== 'string')) {
    return { ok: false, message: 'The type in this file is damaged, so nothing was imported.' }
  }
  return { ok: true, file: d as unknown as ImportFile }
}

// ---------- mapping ----------

type Placement = Pick<MapScoreInput, 'dimension' | 'layer' | 'component' | 'fundamentalQuestion'>
// Placements follow docs/content/aspects.md: each lands on an aspect and the
// fundamental question it helps answer.
const DISPOSITIONS: Placement = { dimension: 'within', layer: 'trait', component: 'dispositions', fundamentalQuestion: 'what-am-i-like' }
const RELATING: Placement = { dimension: 'between', layer: 'trait', component: 'interpersonal-orientation', fundamentalQuestion: 'how-do-i-relate' }
const CLOSENESS: Placement = { dimension: 'between', layer: 'adaptation', component: 'interpersonal-orientation', fundamentalQuestion: 'how-do-i-handle-closeness' }
const MOTIVES: Placement = { dimension: 'within', layer: 'adaptation', component: 'motivations', fundamentalQuestion: 'what-drives-me' }
const COGNITION: Placement = { dimension: 'within', layer: 'adaptation', component: 'cognition', fundamentalQuestion: 'how-do-i-see-the-world' }
const COMMUNICATION: Placement = { dimension: 'between', layer: 'adaptation', component: 'behavioral-expression', fundamentalQuestion: 'how-do-i-communicate' }

const scorePlacement: Partial<Record<Framework, Record<string, Placement>>> = {
  // As in mini-ipip.md.
  'big-five': {
    extraversion: RELATING,
    agreeableness: RELATING,
    conscientiousness: DISPOSITIONS,
    neuroticism: DISPOSITIONS,
    openness: DISPOSITIONS,
    'intellect-imagination': DISPOSITIONS,
  },
  hexaco: {
    'honesty-humility': RELATING,
    extraversion: RELATING,
    agreeableness: RELATING,
    emotionality: DISPOSITIONS,
    conscientiousness: DISPOSITIONS,
    openness: DISPOSITIONS,
  },
  attachment: {
    'attachment-anxiety': CLOSENESS,
    'attachment-avoidance': CLOSENESS,
  },
}

/** Convert a score to the 0–100 scale and round. */
export function toHundred(value: number, scale: string = '0-100'): number {
  if (scale === '1-5') return Math.round(((value - 1) / 4) * 100)
  if (scale === '1-7') return Math.round(((value - 1) / 6) * 100)
  return Math.round(value)
}

export const enneagramLines: Record<string, string> = {
  '1': 'Centers on doing things right and making them better.',
  '2': 'Centers on being close to and needed by others.',
  '3': 'Centers on accomplishing and being seen as capable.',
  '4': 'Centers on being true to oneself and finding meaning.',
  '5': 'Centers on understanding and having enough inner resources.',
  '6': 'Centers on security, trust and being prepared.',
  '7': 'Centers on possibility, freedom and keeping options open.',
  '8': 'Centers on strength, directness and protecting what matters.',
  '9': 'Centers on peace, harmony and keeping things steady.',
}

const mbtiWords: Record<string, string> = {
  E: 'extraversion', I: 'introversion', S: 'sensing', N: 'intuition',
  T: 'thinking', F: 'feeling', J: 'judging', P: 'perceiving',
}

const lowerFirst = (s: string) => (s ? s[0]!.toLowerCase() + s.slice(1) : s)

export type MappingStep =
  | { kind: 'score'; input: MapScoreInput }
  | { kind: 'fact'; input: MapFactInput }

export type Mapping = { ok: true; steps: MappingStep[] } | { ok: false; message: string }

/** What the guide will do with an import. Pure; the runtime performs it. */
export function mapImport(file: ImportFile, now: string = new Date().toISOString()): Mapping {
  const fw = file.framework
  const scoredAt = file.takenAt && !Number.isNaN(Date.parse(file.takenAt)) ? new Date(file.takenAt).toISOString() : now
  const fact = (statement: string, placement: Placement, tier: 'A' | 'B' | 'C', confidence: MapFactInput['confidence']): MappingStep => ({
    kind: 'fact',
    input: { statement, ...placement, source: 'imported', framework: fw, tier, confidence },
  })

  switch (fw) {
    case 'big-five':
    case 'hexaco':
    case 'attachment': {
      if (file.answers) {
        return { ok: false, message: 'Importing item-by-item answers arrives with the questionnaire. Import the scores instead for now.' }
      }
      const placements = scorePlacement[fw]!
      const steps: MappingStep[] = []
      for (const s of file.scores ?? []) {
        const placement = placements[s.construct]
        if (!placement) return { ok: false, message: `“${s.construct}” isn't a ${frameworkNames[fw]} score we know how to place.` }
        steps.push({
          kind: 'score',
          input: { construct: s.construct, value: toHundred(s.value, s.scale), source: 'imported', framework: fw, tier: 'A', scoredAt, ...placement },
        })
      }
      if (!steps.length && fw === 'attachment' && file.type?.code) {
        steps.push(fact(`Attachment style “${file.type.code}” (imported): how you tend to handle closeness.`, CLOSENESS, 'A', 'low'))
      }
      if (!steps.length) return { ok: false, message: 'There are no scores in this file to place.' }
      return { ok: true, steps }
    }
    case 'via':
    case 'cliftonstrengths': {
      const themes = (file.themes ?? []).map((t) => t.trim()).filter(Boolean).slice(0, 5)
      if (!themes.length) return { ok: false, message: 'There are no strengths listed in this file.' }
      const statement =
        fw === 'via'
          ? `Your top character strengths (imported): ${listOf(themes)}.`
          : `Your top talent themes (imported): ${listOf(themes)}. These are talent themes, not a full personality picture.`
      // Strengths and talent themes are enduring patterns: Dispositions, "What am I generally like?"
      return { ok: true, steps: [fact(statement, DISPOSITIONS, 'B', 'medium')] }
    }
    case 'enneagram': {
      const code = file.type?.code?.replace(/^type\s*/i, '').trim()
      const line = code ? enneagramLines[code] : undefined
      if (!code || !line) return { ok: false, message: 'Enneagram types run from 1 to 9. We couldn’t find one in this file.' }
      const wings = [file.type?.wing ?? []].flat().filter((w): w is string => !!w)
      const label = wings.length ? listOf(wings.map((w) => `${code}w${w}`), 'or') : code
      const statement = `Enneagram type ${label} (imported). In Enneagram language, this type ${lowerFirst(line).replace(/\.$/, '')}. Use this as language for reflection; the evidence behind the Enneagram is limited.`
      return { ok: true, steps: [fact(statement, MOTIVES, 'C', 'low')] }
    }
    case 'mbti-style': {
      const code = file.type?.code?.toUpperCase().match(/^[EI][SN][TF][JP]/)?.[0]
      if (!code) return { ok: false, message: 'We couldn’t find a four-letter type in this file.' }
      // Leanings are described, never shown as numbers (Tier C is reflection only).
      const leans = listOf(code.split('').map((l) => mbtiWords[l]!))
      const statement = `Four-letter type ${code} (imported), read as leanings: you lean toward ${leans}. Use it as language for reflection, not a fixed type.`
      return { ok: true, steps: [fact(statement, COGNITION, 'C', 'low')] }
    }
    case 'disc': {
      const code = file.type?.code?.trim()
      if (!code) return { ok: false, message: 'We couldn’t find a DISC style in this file.' }
      const statement = `DISC style ${code} (imported): a workplace style, shaped by the setting you took it in. Use it as language for reflection.`
      return { ok: true, steps: [fact(statement, COMMUNICATION, 'C', 'low')] }
    }
    case 'other':
      return { ok: false, message: 'Placing answers from other tests on the map is coming soon.' }
  }
}
