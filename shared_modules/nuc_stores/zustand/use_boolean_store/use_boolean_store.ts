import { buildInitialState } from './build_initial_state'
import type { BooleanStoreInterface } from './types'

import { create } from 'zustand'
import type { StoreStateKeyType } from '../../pinia/types/variables'

export function useBooleanStore<K extends StoreStateKeyType>(
  keys: K[],
  initialValue: boolean = true
) {
  return create<BooleanStoreInterface<K>>((set) => ({
    ...buildInitialState(keys, initialValue),
    toggle: (key) =>
      set(
        (state) =>
          ({
            [key]: !state[key],
          }) as Partial<BooleanStoreInterface<K>>
      ),
    setAllTo: (value) =>
      set(
        () =>
          buildInitialState(keys, value) as Partial<BooleanStoreInterface<K>>
      ),
  }))
}
