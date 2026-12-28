import type { BooleanStateMap } from './types'

export function buildInitialState<K extends string>(
  keys: K[],
  value: boolean
): BooleanStateMap<K> {
  return keys.reduce(
    (state, key) => {
      state[key] = value
      return state
    },
    {} as BooleanStateMap<K>
  )
}
