// Simulated imports through the DNA runtime:
// import-result (self) → map-score / map-fact (guide) → finish-mapping (guide)
// → accept-import or discard-import (self, on the review screen).
import { perform, query } from '../dna/runtime'
import { mapImport, type ImportFile } from '../content/importMapping'
import type { ExternalResultValues } from '../dna/generated'
import { load } from '../store/storage'
import type { DnaRecord, Store } from '../store/types'

export type ImportFormat = NonNullable<ExternalResultValues['format']>
export type ImportOutcome = { ok: true; resultId: string } | { ok: false; message: string }

export function runImport(profileId: string, file: ImportFile, format: ImportFormat): ImportOutcome {
  const mapping = mapImport(file)
  if (!mapping.ok) return mapping

  const created = perform('import-result', {
    actor: 'self',
    targetId: profileId,
    input: {
      framework: file.framework,
      format,
      summary: file.summary,
      // Every import in the prototype is simulated, whatever the file says.
      isSimulated: true,
      ...(file.provider ? { providerName: file.provider } : {}),
      // Keep what was imported on the record, not just the summary.
      ...(file.type?.code ? { typeCode: file.type.code } : {}),
      ...(file.type?.wing ? { wings: [file.type.wing].flat().filter((w): w is string => !!w) } : {}),
      ...(file.themes?.length ? { themes: file.themes } : {}),
      ...(file.takenAt && !Number.isNaN(Date.parse(file.takenAt)) ? { takenAt: new Date(file.takenAt).toISOString() } : {}),
    },
  })
  if (!created.ok) return { ok: false, message: created.refusal.message }
  const resultId = created.created.result.id

  for (const step of mapping.steps) {
    const r =
      step.kind === 'score'
        ? perform('map-score', { actor: 'guide', targetId: resultId, input: step.input })
        : perform('map-fact', { actor: 'guide', targetId: resultId, input: step.input })
    if (!r.ok) {
      perform('discard-import', { actor: 'self', targetId: resultId, input: {} })
      return { ok: false, message: r.refusal.message }
    }
  }
  const finished = perform('finish-mapping', { actor: 'guide', targetId: resultId, input: {} })
  if (!finished.ok) return { ok: false, message: finished.refusal.message }
  return { ok: true, resultId }
}

/** Everything an import placed on the map. */
export function importContents(resultId: string, store: Store = load()) {
  return {
    scores: query('score', (s) => s.values.result === resultId, store) as DnaRecord<'score'>[],
    facts: query('profile-fact', (f) => f.values.result === resultId, store) as DnaRecord<'profile-fact'>[],
  }
}
