import { describe, expect, it } from 'vitest'

import { testCases } from './cases'
import * as nucleifyMod0 from './index'
import * as nucleifyMod1 from '../initial_store_state'

describe('setAllStatesTo', (): void => {
  testCases.forEach(({ value, description }): void => {
    it(description, (): void => {
      expect(
        nucleifyMod0.setAllStatesTo(
          nucleifyMod1.initialStoreState([], value),
          value
        )
      ).toEqual(nucleifyMod1.initialStoreState([], value))
    })
  })
})
