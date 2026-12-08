import { beforeEach, describe, expect, it } from 'vitest'

import * as nucleifyMod0 from './index'

describe('sessionStorageGetItem', (): void => {
  beforeEach((): void => {
    globalThis.__TEST_CLIENT__ = true

    sessionStorage.clear()
  })

  it('returns value when key exists', (): void => {
    sessionStorage.setItem('key', 'stored')

    const result = nucleifyMod0.sessionStorageGetItem('key')

    expect(result).toBe('stored')
  })

  it('returns undefined when key is missing', (): void => {
    const result = nucleifyMod0.sessionStorageGetItem('missing')

    expect(result).toBeUndefined()
  })
})
