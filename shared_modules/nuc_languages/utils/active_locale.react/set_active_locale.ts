import { defaultLocale } from './constants'
import { activeLocaleState } from './state'
import { isSupportedLocale } from '../fetch_locale_messages'

export function setActiveLocale(locale: string | undefined): void {
  if (locale && isSupportedLocale(locale)) {
    activeLocaleState.activeLocale = locale
    return
  }
  activeLocaleState.activeLocale = defaultLocale
}
