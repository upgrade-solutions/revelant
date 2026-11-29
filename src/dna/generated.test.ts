import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { generateDnaTypes } from '../../scripts/generate-dna-types'
import { behaviour, structure } from './load'

it('src/dna/generated.ts matches dna/*.json (run `npm run dna:types` if this fails)', () => {
  const onDisk = readFileSync(resolve(__dirname, 'generated.ts'), 'utf8')
  expect(onDisk).toBe(generateDnaTypes(structure, behaviour))
})
