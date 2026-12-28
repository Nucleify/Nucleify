import { locales } from './state'
import { getActiveLocale } from '../active_locale.react'
import { requireLocaleMessages } from '../fetch_locale_messages'

export async function refreshTranslationMessages(): Promise<void> {
  if (typeof window === 'undefined') return

  const locale = getActiveLocale()
  try {
    locales[locale] = await requireLocaleMessages(locale)
  } catch {
    /* network error */
  }
}
