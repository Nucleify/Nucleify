import type { StoreStatesInterface } from '../types/interfaces'
import type { StoreStateKeyType } from '../types/variables'

export function initialStoreState<T>(
  keys: StoreStateKeyType[],
  initialValue: T
): StoreStatesInterface<T> {
  const state: StoreStatesInterface<T> = {} as StoreStatesInterface<T>

  keys.forEach((key: StoreStateKeyType): void => {
    state[key] = initialValue
  })

  return state
}
