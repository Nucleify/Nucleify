import { beforeEach, describe, expect, it } from 'vitest'

import * as nucleifyMod0 from './index'

describe('localStorageGetItem', (): void => {
  beforeEach((): void => {
    globalThis.__TEST_CLIENT__ = true

    localStorage.clear()
  })

  it('returns value when key exists', (): void => {
    localStorage.setItem('key', 'stored')

    const result = nucleifyMod0.localStorageGetItem('key')

    expect(result).toBe('stored')
  })

  it('returns undefined when key is missing', (): void => {
    const result = nucleifyMod0.localStorageGetItem('missing')

    expect(result).toBeUndefined()
  })
})
