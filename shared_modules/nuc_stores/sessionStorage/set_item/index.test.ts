import { beforeEach, describe, expect, it } from 'vitest'

import * as nucleifyMod0 from './index'

describe('sessionStorageSetItem', (): void => {
  beforeEach((): void => {
    globalThis.__TEST_CLIENT__ = true

    sessionStorage.clear()
  })

  it('sets the item', (): void => {
    nucleifyMod0.sessionStorageSetItem('key', 'value')

    const storedValue = sessionStorage.getItem('key')

    expect(storedValue).toBe('value')
  })
})
