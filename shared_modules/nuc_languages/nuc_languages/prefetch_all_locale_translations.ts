import type { NuxtApp } from 'nuxt/app'

import { fetchAndCacheLocale } from './fetch_and_cache_locale'
import { getTranslationState } from './get_translation_state'
import { resolveActiveLocale } from './resolve_active_locale'

import { SUPPORTED_LOCALES } from '../utils/fetch_locale_messages'

export function prefetchAllLocaleTranslations(nuxtApp: NuxtApp): void {
  if (import.meta.server) return

  const i18n = nuxtApp.$i18n as { locale: { value: string } } | undefined
  if (!i18n) return

  getTranslationState(nuxtApp)
  const activeLocale = resolveActiveLocale(nuxtApp, i18n)
  const pending = SUPPORTED_LOCALES.filter((locale) => locale !== activeLocale)

  void Promise.all(
    pending.map((locale) => fetchAndCacheLocale(nuxtApp, locale))
  )
}
