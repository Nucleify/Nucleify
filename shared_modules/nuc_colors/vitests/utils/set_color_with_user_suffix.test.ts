import { describe, expect, it } from 'vitest'

import * as nucleifyMod1 from '../../../nuc_stores/cookie/set_item'
import * as nucleifyMod2 from '../../../nuc_stores/localStorage/set_item'
import * as nucleifyMod0 from '../../utils/color_storage'
import { setColorWithUserSuffix } from '../../utils/set_color_with_user_suffix'

describe('setColorWithUserSuffix', (): void => {
  it('should set cookie and localStorage with user suffix', (): void => {
    const key = 'task-c'
    const value = '#ff0000'
    const userKey = `${key}-u`
    const storageKey = nucleifyMod0.getColorStorageKey(userKey)

    nucleifyMod1.cookieSetItem(storageKey, '')
    nucleifyMod2.localStorageSetItem(storageKey, '')

    setColorWithUserSuffix(key, value)

    expect(document.cookie.includes(`${storageKey}=${value}`)).toBe(true)
    expect(localStorage.getItem(storageKey)).toBe(value)
  })
})
