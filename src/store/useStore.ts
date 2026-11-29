import { useSyncExternalStore } from 'react'
import { load, subscribe } from './storage'
import type { Store } from './types'

export function useStore(): Store {
  return useSyncExternalStore(subscribe, load, load)
}
