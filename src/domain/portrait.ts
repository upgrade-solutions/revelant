// A quote-like portrait per product: one line per aspect, picked from what's
// on the map. Template-based, no AI. Tier C lines are marked as reflection,
// and numbers never appear for Tier C (CLAUDE.md, Rule 3).
import type { Aspect, ProductAspects } from '../content/aspects'
import { enneagramLines } from '../content/importMapping'
import { constructLabels } from '../ui/ItemCard'
import { listOf } from '../content/guidedSequences'
import type { ProfileItem } from './profileView'

export type AspectView = {
  aspect: Aspect
  items: ProfileItem[]
  /** Scores that can be drawn as bars (Tier A or B, never C). */
  scores: ProfileItem[]
  /** The line that best sums up this aspect, if anything is known. */
  line?: PortraitLine
}

export type PortraitLine = {
  text: string
  /** Where it came from, in plain words. */
  source: string
  reflection: boolean
  /** Summarizes scores that are already drawn as bars. */
  fromScores?: boolean
}

/** Items for one product, grouped by its aspects. */
export function aspectViews(pa: ProductAspects, items: ProfileItem[]): AspectView[] {
  const mine = items.filter((i) => i.dimension === pa.dimension)
  return pa.aspects.map((aspect) => {
    const its = mine.filter((i) => i.component === aspect.id)
    const scores = its.filter((i) => i.kind === 'score' && i.value !== undefined && !i.reflectionOnly)
    return { aspect, items: its, scores, line: bestLine(its) }
  })
}

// Confirmed beats unconfirmed; your own words beat imports; stronger evidence beats weaker.
function rank(i: ProfileItem): number {
  let r = 0
  if (i.status === 'confirmed') r += 100
  if (i.kind === 'fact' && i.source === 'guided') r += 50
  if (i.tier === 'A') r += 30
  if (i.tier === 'B') r += 20
  if (i.tier === 'C') r += 5
  return r
}

function bestLine(items: ProfileItem[]): PortraitLine | undefined {
  const facts = items.filter((i) => i.kind === 'fact')
  const best = [...facts].sort((a, b) => rank(b) - rank(a))[0]
  if (best) return lineFor(best)
  const scores = items.filter((i) => i.kind === 'score')
  if (!scores.length) return undefined
  const names = scores.map((x) => (constructLabels[x.text] ?? x.text).toLowerCase())
  return {
    text: `Measured: ${listOf(names)}.`,
    source: scores[0]!.frameworkLabel ?? 'Imported',
    reflection: false,
    fromScores: true,
  }
}

const firstSentence = (s: string) => (s.match(/^.*?[.!?](\s|$)/)?.[0] ?? s).trim()

/** A short, quote-like line for one fact. */
export function lineFor(item: ProfileItem): PortraitLine {
  const text = item.text
  switch (item.framework) {
    case 'enneagram': {
      const type = text.match(/type (\d)/)?.[1]
      const label = text.match(/type ([\dw]+(?: or [\dw]+)?)/)?.[1]
      const line = type ? enneagramLines[type] : undefined
      if (line) return { text: line, source: `Enneagram ${label ?? type} · reflection`, reflection: true }
      break
    }
    case 'cliftonstrengths':
    case 'via': {
      const list = text.match(/: (.*?)\./)?.[1]
      if (list) return { text: `Strengths: ${list}.`, source: item.frameworkLabel ?? 'Imported', reflection: false }
      break
    }
    case 'mbti-style': {
      const leans = text.match(/you lean toward (.*?)\./)?.[1]
      if (leans) return { text: `Leans toward ${leans}.`, source: 'Four-letter type · reflection', reflection: true }
      break
    }
    case 'disc': {
      const style = text.match(/DISC style (\S+)/)?.[1]
      if (style) return { text: `A ${style} workplace style.`, source: 'DISC · reflection', reflection: true }
      break
    }
  }
  return {
    text: firstSentence(text),
    source: item.source === 'guided' ? 'Your answers' : (item.frameworkLabel ?? 'Imported'),
    reflection: item.reflectionOnly && item.source !== 'guided',
  }
}

/** How explored an aspect is, 0–3 (for the petal visual). */
export function explored(view: AspectView): number {
  return Math.min(3, view.items.length)
}
