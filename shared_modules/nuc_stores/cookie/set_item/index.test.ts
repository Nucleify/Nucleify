import { beforeEach, describe, expect, it } from 'vitest'

import * as nucleifyMod0 from './index'

describe('cookieSetItem', (): void => {
  beforeEach((): void => {
    globalThis.__TEST_CLIENT__ = true

    document.cookie = ''
  })

  it('sets the item', (): void => {
    nucleifyMod0.cookieSetItem('key', 'value')

    const storedValue = document.cookie

    expect(storedValue).toBe('i18n_redirected=undefined; key=value')
  })
})
