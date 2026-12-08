import { beforeEach, describe, expect, it } from 'vitest'

import * as nucleifyMod0 from './index'

describe('cookieGetItem', (): void => {
  beforeEach((): void => {
    globalThis.__TEST_CLIENT__ = true

    document.cookie = 'key=stored'
  })

  it('returns value when key exists', (): void => {
    document.cookie = 'key=stored'

    const result = nucleifyMod0.cookieGetItem('key')

    expect(result).toBe('stored')
  })

  it('returns undefined when key is missing', (): void => {
    const result = nucleifyMod0.cookieGetItem('missing')

    expect(result).toBeUndefined()
  })
})
