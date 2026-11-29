import { useSyncExternalStore } from 'react'
import { load, subscribe } from './storage'
import type { Store } from './types'

export function useStore(): Store {
  return useSyncExternalStore(subscribe, load, load)
}

export function useSelector<T>(select: (store: Store) => T): T {
  return select(useStore())
}
