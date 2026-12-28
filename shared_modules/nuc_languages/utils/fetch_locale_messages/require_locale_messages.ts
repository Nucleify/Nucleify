import { fetchLocaleMessages } from './fetch_locale_messages'
import type { LocaleDict, SupportedLocale } from './types'

export async function requireLocaleMessages(
  locale: SupportedLocale
): Promise<LocaleDict> {
  const messages = await fetchLocaleMessages(locale)
  if (!messages) {
    throw new Error(
      `[nuc_languages] Translations for "${locale}" could not be loaded from API`
    )
  }
  return messages
}
