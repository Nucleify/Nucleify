import { defaultLocale } from './constants'
import type { LocaleCode } from './types'

export const activeLocaleState: { activeLocale: LocaleCode } = {
  activeLocale: defaultLocale,
}
