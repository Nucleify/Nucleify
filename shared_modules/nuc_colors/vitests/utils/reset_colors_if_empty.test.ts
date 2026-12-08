import { beforeEach, describe, expect, it, vi } from 'vitest'

import * as nucleifyMod1 from '../../../nuc_stores/localStorage/get_item'
import * as nucleifyMod2 from '../../../nuc_stores/localStorage/set_item'
import * as nucleifyMod0 from '../../utils/color_storage'
import { resetColorsIfEmpty } from '../../utils/reset_colors_if_empty'
import * as nucleifyMod3 from '../../utils/reset_colors_to_default'

describe('resetColorsIfEmpty', (): void => {
  beforeEach((): void => {
    vi.restoreAllMocks()
    Object.defineProperty(import.meta, 'client', {
      value: true,
      configurable: true,
    })
  })

  it('should reset colors and set localStorage flag if not initialized', (): void => {
    const initializedKey = nucleifyMod0.colorStorageGetInitializedKey()
    const getItemSpy = vi
      .spyOn(nucleifyMod1, 'localStorageGetItem')
      .mockReturnValue(null)
    const setItemSpy = vi
      .spyOn(nucleifyMod2, 'localStorageSetItem')
      .mockImplementation()
    const resetSpy = vi
      .spyOn(nucleifyMod3, 'resetColorsToDefault')
      .mockImplementation()

    resetColorsIfEmpty()

    expect(getItemSpy).toHaveBeenCalledWith(initializedKey)
    expect(setItemSpy).toHaveBeenCalledWith(initializedKey, 'true')
    expect(resetSpy).toHaveBeenCalled()
  })

  it('should not reset colors if already initialized', (): void => {
    vi.spyOn(nucleifyMod1, 'localStorageGetItem').mockReturnValue('true')
    const setItemSpy = vi
      .spyOn(nucleifyMod2, 'localStorageSetItem')
      .mockImplementation()
    const resetSpy = vi
      .spyOn(nucleifyMod3, 'resetColorsToDefault')
      .mockImplementation()

    resetColorsIfEmpty()

    expect(setItemSpy).not.toHaveBeenCalled()
    expect(resetSpy).not.toHaveBeenCalled()
  })
})
