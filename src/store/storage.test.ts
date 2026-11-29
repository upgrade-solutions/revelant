import { perform } from '../dna/runtime'
import { STORAGE_KEY, clearAll, emptyStore, exportFileName, exportJson, importJson, load, resetCacheForTests } from './storage'

function makeSomeData() {
  const p = perform('create-profile', { actor: 'self', input: { displayName: 'Ada' } })
  if (!p.ok) throw new Error('setup failed')
  perform('finish-onboarding', { actor: 'self', targetId: p.record.id, input: { ageConfirmed: true, noticeAcknowledged: true } })
  perform('log-check-in', {
    actor: 'self',
    targetId: p.record.id,
    input: { moment: '2026-11-29T09:00:00.000Z', mood: 4, energy: 2, stress: 3, setting: 'home', note: 'Slow morning' },
  })
}

describe('storage', () => {
  it('starts empty', () => {
    expect(load()).toEqual(emptyStore())
  })

  it('persists under one key and survives a reload', () => {
    makeSomeData()
    expect(Object.keys(localStorage)).toEqual([STORAGE_KEY])
    const before = load()
    resetCacheForTests()
    expect(load()).toEqual(before)
  })

  it('clear → load gives an empty store', () => {
    makeSomeData()
    clearAll()
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    expect(load()).toEqual(emptyStore())
    resetCacheForTests()
    expect(load()).toEqual(emptyStore())
  })

  it('export → import round-trips exactly', () => {
    makeSomeData()
    const exported = exportJson()
    const before = load()
    clearAll()
    expect(importJson(exported)).toEqual({ ok: true })
    expect(load()).toEqual(before)
    expect(exportJson()).toBe(exported)
  })

  it.each([
    ['not JSON', '{nope'],
    ['not an object', '[1,2,3]'],
    ['some other JSON', '{"hello":"world"}'],
    ['a newer schema', JSON.stringify({ ...emptyStore(), schema: 2 })],
    ['an unknown entity', JSON.stringify({ ...emptyStore(), records: { spaceship: [] } })],
    ['a damaged record', JSON.stringify({ ...emptyStore(), records: { profile: [{ id: 1 }] } })],
    ['damaged history', JSON.stringify({ ...emptyStore(), history: [{ at: 'x', action: 'fly', actor: 'self', createdIds: [] }] })],
  ])('rejects %s with a friendly message and changes nothing', (_label, text) => {
    makeSomeData()
    const before = load()
    const r = importJson(text)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.message).toMatch(/nothing was changed/)
    expect(load()).toBe(before)
  })

  it('names exports by local date', () => {
    expect(exportFileName(new Date(2026, 0, 5))).toBe('revelant-export-2026-01-05.json')
  })
})
