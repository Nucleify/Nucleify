import { beforeEach, describe, expect, it } from 'vitest'

import { localStorageRemoveItem } from './index'

describe('localStorageRemoveItem', (): void => {
  beforeEach((): void => {
    localStorage.clear()
  })

  it('removes only the given item', (): void => {
    localStorage.setItem('key', 'value')
    localStorage.setItem('other', 'kept')

    localStorageRemoveItem('key')

    expect(localStorage.getItem('key')).toBeNull()
    expect(localStorage.getItem('other')).toBe('kept')
  })
})
