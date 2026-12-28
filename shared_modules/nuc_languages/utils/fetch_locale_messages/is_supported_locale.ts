import { SUPPORTED_LOCALES } from './constants'
import type { SupportedLocale } from './types'

export function isSupportedLocale(code: string): code is SupportedLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(code)
}
