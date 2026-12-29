import type { NuxtApp } from 'nuxt/app'

import { applyDbMessagesToI18n } from './apply_db_messages_to_i18n'
import { cacheLocaleMessages } from './cache_locale_messages'
import { getTranslationState } from './get_translation_state'
import { hasCachedLocale } from './has_cached_locale'

import {
  fetchLocaleMessages,
  type SupportedLocale,
} from '../utils/fetch_locale_messages'

export async function fetchAndCacheLocale(
  nuxtApp: NuxtApp,
  locale: SupportedLocale
): Promise<boolean> {
  const translationState = getTranslationState(nuxtApp)
  if (hasCachedLocale(translationState, locale)) {
    applyDbMessagesToI18n(nuxtApp.$i18n, {
      [locale]: translationState.value[locale],
    })
    return true
  }

  const messages = await fetchLocaleMessages(locale)
  if (!messages) return false

  cacheLocaleMessages(translationState, locale, messages)
  applyDbMessagesToI18n(nuxtApp.$i18n, { [locale]: messages })
  return true
}
