import type { NuxtApp } from 'nuxt/app'

import { isSupportedLocale } from './utils/fetch_locale_messages'
import { ensureLocaleTranslations } from './utils/translations'

/** UI wiped - re-register components after rewrite. */
export function registerNucLanguages(nuxtApp: NuxtApp): void {
  // @ts-expect-error - hook z @nuxtjs/i18n
  nuxtApp.hook('i18n:localeSwitched', (payload: unknown) => {
    if (import.meta.server) return
    const newLocale =
      payload &&
      typeof payload === 'object' &&
      'newLocale' in payload &&
      typeof (payload as { newLocale?: unknown }).newLocale === 'string'
        ? (payload as { newLocale: string }).newLocale
        : ''
    if (!isSupportedLocale(newLocale)) return
    void ensureLocaleTranslations(nuxtApp, newLocale)
  })
}
