import { beforeEach, describe, expect, it, vi } from 'vitest'

import * as nucleifyMod6 from '../../../nuc_stores/cookie/set_item'
import * as nucleifyMod5 from '../../../nuc_stores/localStorage/set_item'
import * as nucleifyMod3 from '../../constants/default'
import * as nucleifyMod1 from '../../constants/keys'
import * as nucleifyMod2 from '../../constants/shades'
import * as nucleifyMod0 from '../../utils/color_storage'
import { resetColorsToDefault } from '../../utils/reset_colors_to_default'
import * as nucleifyMod4 from '../../utils/update_user_colors_in_database'

describe('resetColorsToDefault', (): void => {
  beforeEach((): void => {
    vi.clearAllMocks()
    vi.spyOn(nucleifyMod4, 'clearUserColorsCache').mockImplementation()
    vi.spyOn(nucleifyMod4, 'updateAllUserColorsInDatabase').mockResolvedValue(
      undefined
    )
  })

  it('should reset all colors to default values', async (): Promise<void> => {
    await resetColorsToDefault()

    const styleElement = document.getElementById(
      `nuc-color-vars-${nucleifyMod0.getColorFramework()}`
    )
    expect(styleElement).toBeTruthy()
    expect(styleElement?.tagName).toBe('STYLE')

    const styleContent = styleElement?.textContent || ''

    nucleifyMod1.colorKeys.forEach((item) => {
      nucleifyMod2.colorShades.forEach((state) => {
        const key = `${item}-${state}`
        const defaultValue = nucleifyMod3.defaultColors[key]

        if (defaultValue) {
          expect(styleContent).toContain(`--${key}: ${defaultValue}`)
        }
      })
    })
  })

  it('should persist reset colors to the database', async (): Promise<void> => {
    await resetColorsToDefault()

    expect(nucleifyMod4.clearUserColorsCache).toHaveBeenCalledTimes(1)
    expect(nucleifyMod4.updateAllUserColorsInDatabase).toHaveBeenCalledTimes(1)
  })

  it('should call storage functions correctly', async (): Promise<void> => {
    const localStorageSetItemSpy = vi
      .spyOn(nucleifyMod5, 'localStorageSetItem')
      .mockImplementation()
    const cookieSetItemSpy = vi
      .spyOn(nucleifyMod6, 'cookieSetItem')
      .mockImplementation()

    await resetColorsToDefault()

    const expectedCalls = nucleifyMod1.colorKeys.reduce((acc, item) => {
      return (
        acc +
        nucleifyMod2.colorShades.filter(
          (state) => nucleifyMod3.defaultColors[`${item}-${state}`]
        ).length
      )
    }, 0)

    expect(localStorageSetItemSpy).toHaveBeenCalledTimes(expectedCalls)
    expect(cookieSetItemSpy).toHaveBeenCalledTimes(expectedCalls)
  })
})
