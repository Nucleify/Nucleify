import { activeLocaleState } from './state'
import type { LocaleCode } from './types'

export function getActiveLocale(): LocaleCode {
  return activeLocaleState.activeLocale
}
