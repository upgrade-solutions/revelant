// npm run dna:types: regenerate src/dna/generated.ts from dna/*.json.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { generateDnaTypes } from './generate-dna-types.ts'
import type { BehaviourDoc, StructureDoc } from '../src/dna/schema.ts'

const root = (p: string) => fileURLToPath(new URL(`../${p}`, import.meta.url))
const read = <T>(p: string) => JSON.parse(readFileSync(root(p), 'utf8')) as T

const source = generateDnaTypes(
  read<StructureDoc>('dna/revelant.structure.json'),
  read<BehaviourDoc>('dna/revelant.behaviour.json'),
)
writeFileSync(root('src/dna/generated.ts'), source)
console.log('Wrote src/dna/generated.ts')
