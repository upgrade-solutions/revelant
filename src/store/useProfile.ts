import type { DnaRecord } from './types'
import { useStore } from './useStore'

/** The one profile on this device, if any. */
export function useProfile(): DnaRecord<'profile'> | undefined {
  const store = useStore()
  return store.records.profile?.[0] as DnaRecord<'profile'> | undefined
}
