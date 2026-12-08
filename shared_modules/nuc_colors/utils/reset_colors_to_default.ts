import { applyColorsWithSystemAndUser } from './apply_colors_with_system_and_user'
import { colorStorageGet, colorStorageSet } from './color_storage'
import {
  clearUserColorsCache,
  updateAllUserColorsInDatabase,
} from './update_user_colors_in_database'

import { defaultColors } from '../constants/default'
import { colorKeys } from '../constants/keys'
import { colorShades } from '../constants/shades'

export async function resetColorsToDefault(): Promise<void> {
  if (typeof window === 'undefined') return

  colorKeys.forEach((item: string): void =>
    colorShades.forEach((state: string): void => {
      const key = `${item}-${state}`
      const systemKey = `${key}-s`
      const userKey = `${key}-u`
      const systemValue = colorStorageGet(systemKey) || defaultColors[key] || ''

      if (systemValue) {
        colorStorageSet(userKey, systemValue)
      }
    })
  )

  applyColorsWithSystemAndUser()
  document.dispatchEvent(new Event('colorUpdated'))

  clearUserColorsCache()
  await updateAllUserColorsInDatabase()
}
