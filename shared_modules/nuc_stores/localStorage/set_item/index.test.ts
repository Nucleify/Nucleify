import { beforeEach, describe, expect, it } from 'vitest'

import * as nucleifyMod0 from './index'

describe('localStorageSetItem', (): void => {
  beforeEach((): void => {
    globalThis.__TEST_CLIENT__ = true

    localStorage.clear()
  })

  it('sets the item', (): void => {
    nucleifyMod0.localStorageSetItem('key', 'value')

    const storedValue = localStorage.getItem('key')

    expect(storedValue).toBe('value')
  })
})
