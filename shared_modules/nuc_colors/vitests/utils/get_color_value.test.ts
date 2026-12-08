import { beforeEach, describe, expect, it, vi } from 'vitest'

import * as nucleifyMod0 from '../../../nuc_stores/cookie/get_item'
import * as nucleifyMod1 from '../../../nuc_stores/localStorage/get_item'
import * as nucleifyMod2 from '../../constants/default'
import { getColorValue } from '../../utils/get_color_value'

describe('getColorValue', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('should return value from cookie if available', () => {
    vi.spyOn(nucleifyMod0, 'cookieGetItem').mockReturnValue('#ff0000')
    vi.spyOn(nucleifyMod1, 'localStorageGetItem').mockReturnValue(null)
    vi.spyOn(nucleifyMod2, 'defaultColors', 'get').mockReturnValue({
      test: '#000000',
    })

    const result = getColorValue('test')
    expect(result).toBe('#ff0000')
  })

  it('should return value from localStorage if cookie is empty', () => {
    vi.spyOn(nucleifyMod0, 'cookieGetItem').mockReturnValue('')
    vi.spyOn(nucleifyMod1, 'localStorageGetItem').mockReturnValue('#00ff00')
    vi.spyOn(nucleifyMod2, 'defaultColors', 'get').mockReturnValue({
      test: '#000000',
    })

    const result = getColorValue('test')
    expect(result).toBe('#00ff00')
  })

  it('should return value from defaultColors if both cookie and localStorage are empty', () => {
    vi.spyOn(nucleifyMod0, 'cookieGetItem').mockReturnValue('')
    vi.spyOn(nucleifyMod1, 'localStorageGetItem').mockReturnValue('')
    vi.spyOn(nucleifyMod2, 'defaultColors', 'get').mockReturnValue({
      test: '#0000ff',
    })

    const result = getColorValue('test')
    expect(result).toBe('#0000ff')
  })

  it('should return empty string if no value is found', () => {
    vi.spyOn(nucleifyMod0, 'cookieGetItem').mockReturnValue('')
    vi.spyOn(nucleifyMod1, 'localStorageGetItem').mockReturnValue('')
    vi.spyOn(nucleifyMod2, 'defaultColors', 'get').mockReturnValue({})

    const result = getColorValue('test')
    expect(result).toBe('')
  })
})
