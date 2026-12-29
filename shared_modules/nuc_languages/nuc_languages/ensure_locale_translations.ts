import type { NuxtApp } from 'nuxt/app'

import { applyDbMessagesToI18n } from './apply_db_messages_to_i18n'
import { cacheLocaleMessages } from './cache_locale_messages'
import { getTranslationState } from './get_translation_state'
import { hasCachedLocale } from './has_cached_locale'

import {
  requireLocaleMessages,
  type SupportedLocale,
} from '../utils/fetch_locale_messages'

export async function ensureLocaleTranslations(
  nuxtApp: NuxtApp,
  locale: SupportedLocale
): Promise<void> {
  const i18n = nuxtApp.$i18n as { locale: { value: string } } | undefined
  if (!i18n) return

  const translationState = getTranslationState(nuxtApp)

  if (hasCachedLocale(translationState, locale)) {
    applyDbMessagesToI18n(nuxtApp.$i18n, {
      [locale]: translationState.value[locale],
    })
    i18n.locale.value = locale
    return
  }

  const messages = await requireLocaleMessages(locale)
  cacheLocaleMessages(translationState, locale, messages)
  applyDbMessagesToI18n(nuxtApp.$i18n, { [locale]: messages })
  i18n.locale.value = locale
}
