import { describe, expect, it } from 'vitest'

import * as nucleifyMod0 from '../../constants/keys'
import * as nucleifyMod1 from '../../utils/get_color_value'
import { useColors } from '../../utils/use_colors'

describe('useColors', (): void => {
  it('should return an object with all color keys and their colors', (): void => {
    const result = useColors()

    nucleifyMod0.colorKeys.forEach((key: string): void => {
      expect(result.colors).toHaveProperty(key)

      const itemColors = result.colors[key]

      expect(itemColors).toHaveProperty('primary')
      expect(itemColors).toHaveProperty('hover')
      expect(itemColors).toHaveProperty('secondary')

      expect(itemColors.primary).toBe(
        nucleifyMod1.getColorValue(`${key}-c-u`) ||
          nucleifyMod1.getColorValue(`${key}-c-s`)
      )
      expect(itemColors.hover).toBe(
        nucleifyMod1.getColorValue(`${key}-hv-u`) ||
          nucleifyMod1.getColorValue(`${key}-hv-s`)
      )
      expect(itemColors.secondary).toBe(
        nucleifyMod1.getColorValue(`${key}-sc-u`) ||
          nucleifyMod1.getColorValue(`${key}-sc-s`)
      )
    })
  })
})
