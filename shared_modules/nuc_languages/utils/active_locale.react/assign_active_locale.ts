import { activeLocaleState } from './state'
import type { LocaleCode } from './types'

export function assignActiveLocale(code: LocaleCode): void {
  activeLocaleState.activeLocale = code
}
