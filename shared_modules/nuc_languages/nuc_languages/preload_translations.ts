import type { NuxtApp } from 'nuxt/app'
import { useState } from 'nuxt/app'

import { STATE_KEY } from './constants'
import { ensureLocaleTranslations } from './ensure_locale_translations'
import { prefetchAllLocaleTranslations } from './prefetch_all_locale_translations'
import { resolveActiveLocale } from './resolve_active_locale'
import type { TranslationMessages } from './types'

import { isSupportedLocale } from '../utils/fetch_locale_messages'

export async function preloadTranslations(nuxtApp: NuxtApp): Promise<void> {
  const i18n = nuxtApp.$i18n as { locale: { value: string } } | undefined
  if (!i18n) return

  useState<TranslationMessages>(STATE_KEY, () => ({}))

  const lang = nuxtApp._route?.params?.lang as string | undefined
  if (lang && isSupportedLocale(lang)) {
    i18n.locale.value = lang
  }

  const activeLocale = resolveActiveLocale(nuxtApp, i18n)
  await ensureLocaleTranslations(nuxtApp, activeLocale)
  prefetchAllLocaleTranslations(nuxtApp)
}
