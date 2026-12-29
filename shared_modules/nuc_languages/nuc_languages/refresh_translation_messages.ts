import { useNuxtApp, useState } from 'nuxt/app'

import { applyDbMessagesToI18n } from './apply_db_messages_to_i18n'
import { STATE_KEY } from './constants'
import { resolveActiveLocale } from './resolve_active_locale'
import type { TranslationMessages } from './types'

import { requireLocaleMessages } from '../utils/fetch_locale_messages'

export async function refreshTranslationMessages(): Promise<void> {
  if (import.meta.server) return
  const nuxtApp = useNuxtApp()
  if (!nuxtApp.$i18n) return
  // biome-ignore lint/suspicious/noExplicitAny: $i18n from @nuxtjs/i18n
  const i18n = nuxtApp.$i18n as any
  const locale = resolveActiveLocale(nuxtApp, i18n)

  try {
    const messages = await requireLocaleMessages(locale)
    const fresh: TranslationMessages = { [locale]: messages }
    applyDbMessagesToI18n(nuxtApp.$i18n, fresh)
    const translationState = useState<TranslationMessages>(
      STATE_KEY,
      () => ({})
    )
    translationState.value = {
      ...translationState.value,
      ...fresh,
    }
  } catch (_err) {
    /* network error */
  }
}
