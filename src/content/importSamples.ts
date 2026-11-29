// The sample files in docs/content/import-samples, loaded at build time (no
// network). Only those whose framework and blocks we can map are offered.
import { mapImport, parseImportFile, type ImportFile } from './importMapping'

const modules = import.meta.glob<{ default: unknown }>('../../docs/content/import-samples/*.json', { eager: true })

export type ImportSample = { id: string; file: ImportFile }

export const allImportSamples: ImportSample[] = Object.entries(modules)
  .map(([path, mod]) => {
    const parsed = parseImportFile(mod.default)
    if (!parsed.ok) throw new Error(`${path}: ${parsed.message}`)
    return { id: path.split('/').pop()!.replace(/\.json$/, ''), file: parsed.file }
  })
  .sort((a, b) => a.id.localeCompare(b.id))

export const importSamples = allImportSamples.filter((s) => mapImport(s.file).ok)
