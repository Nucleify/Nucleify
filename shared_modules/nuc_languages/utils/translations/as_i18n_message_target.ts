import { getI18nTarget } from './get_i18n_target'
import type { I18nMessageTarget } from './types'

export function asI18nMessageTarget(
  nuxtI18n: unknown
): I18nMessageTarget | null {
  const i18n = getI18nTarget(nuxtI18n)
  if (
    !i18n ||
    typeof i18n !== 'object' ||
    typeof (i18n as I18nMessageTarget).setLocaleMessage !== 'function'
  ) {
    return null
  }
  return i18n as I18nMessageTarget
}
