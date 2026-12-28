import { defaultLocale, locales } from './state'
import { assignActiveLocale } from '../active_locale.react'
import {
  isSupportedLocale,
  type LocaleDict,
  requireLocaleMessages,
} from '../fetch_locale_messages'

export async function preloadLocaleMessages(
  locale: string | undefined
): Promise<LocaleDict> {
  const code = locale && isSupportedLocale(locale) ? locale : defaultLocale
  const messages = await requireLocaleMessages(code)
  locales[code] = messages
  assignActiveLocale(code)
  return messages
}
