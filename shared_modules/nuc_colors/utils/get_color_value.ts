import { colorStorageGet } from './color_storage'

import { defaultColors } from '../constants/default'

export function getColorValue(key: string): string {
  return colorStorageGet(key) || defaultColors[key] || ''
}
