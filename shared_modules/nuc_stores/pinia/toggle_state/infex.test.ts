import { describe, expect, it } from 'vitest'

import { testCases } from './cases'
import * as nucleifyMod0 from './index'

describe('toggleState', (): void => {
  testCases.forEach(({ value, description }): void => {
    it(description, (): void => {
      if (typeof value === 'boolean') {
        expect(nucleifyMod0.toggleState(value)).toBe(!value)
      } else {
        expect(nucleifyMod0.toggleState(value)).toBe(value)
      }
    })
  })
})
