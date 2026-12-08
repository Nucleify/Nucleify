import { describe, expect, it } from 'vitest'

import { testCases } from './cases'
import * as nucleifyMod2 from './index'
import { testStateKeys } from './keys'

import * as nucleifyMod0 from '../types/interfaces'
import * as nucleifyMod1 from '../types/variables'

describe('initialStoreState', (): void => {
  testCases.forEach(({ value, description }): void => {
    it(`sets and returns > ${description}`, (): void => {
      const state: nucleifyMod0.StoreStatesInterface<nucleifyMod1.StoreStateType> =
        nucleifyMod2.initialStoreState<nucleifyMod1.StoreStateType>(
          testStateKeys,
          value
        )

      expect(Object.keys(state)).toHaveLength(testStateKeys.length)

      testStateKeys.forEach((key: nucleifyMod1.StoreStateKeyType): void => {
        expect(state[key]).toBe(value)
      })
    })
  })
})
