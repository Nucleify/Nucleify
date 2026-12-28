import { locales } from './state'
import { assignActiveLocale, type LocaleCode } from '../active_locale.react'
import { type LocaleDict } from '../fetch_locale_messages'

export function hydrateLocaleMessages(
  locale: LocaleCode,
  messages: LocaleDict
): void {
  locales[locale] = messages
  assignActiveLocale(locale)
}
