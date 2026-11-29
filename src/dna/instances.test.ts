import { structure } from './load'
import { loadPerson, people } from '../domain/people'
import { query } from './runtime'

const entities = new Map(structure.entities.map((e) => [e.id, e]))

describe('DNA instances (sample people)', () => {
  it('every instance value is a known attribute with a valid value', () => {
    for (const e of structure.entities) {
      for (const inst of e.instances ?? []) {
        for (const [name, value] of Object.entries(inst.values ?? {})) {
          const attr = e.attributes.find((a) => a.name === name)
          expect(attr, `${e.id}/${inst.id}.${name}`).toBeDefined()
          const vals = attr!.many ? (value as unknown[]) : [value]
          if (attr!.many) expect(Array.isArray(value), `${inst.id}.${name}`).toBe(true)
          for (const v of vals) {
            if (attr!.type === 'enum') expect(attr!.values, `${inst.id}.${name}`).toContain(v)
            if (attr!.type === 'state') expect(attr!.states, `${inst.id}.${name}`).toContain(v)
            if (attr!.type === 'reference') {
              const target = entities.get(attr!.entity!)
              expect(target?.instances?.map((i) => i.id), `${inst.id}.${name} → ${attr!.entity}`).toContain(v)
            }
          }
        }
      }
    }
  })

  it('people come from the profile instances', () => {
    expect(people.map((p) => p.id)).toEqual(['tim', 'mercy', 'eden'])
  })

  it('loading a person links their results and sessions to their profile', () => {
    const r = loadPerson({ id: 'eden' })
    if (!r.ok) throw new Error(r.message)
    expect(query('external-result').every((x) => x.values.profile === r.profileId)).toBe(true)
    expect(query('guided-session').every((x) => x.values.profile === r.profileId)).toBe(true)
    expect(query('external-result')[0]!.values).toMatchObject({ typeCode: '5', wings: ['4'] })
  })
})
