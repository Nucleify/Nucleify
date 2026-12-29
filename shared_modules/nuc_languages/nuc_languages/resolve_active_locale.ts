import type { NuxtApp } from 'nuxt/app'

import {
  isSupportedLocale,
  type SupportedLocale,
} from '../utils/fetch_locale_messages'

export function resolveActiveLocale(
  nuxtApp: NuxtApp,
  i18n: { locale: { value: string } }
): SupportedLocale {
  const fromRoute = nuxtApp._route?.params?.lang as string | undefined
  if (fromRoute && isSupportedLocale(fromRoute)) {
    return fromRoute
  }
  const current = i18n.locale?.value
  if (current && isSupportedLocale(current)) {
    return current
  }
  return 'en'
}
