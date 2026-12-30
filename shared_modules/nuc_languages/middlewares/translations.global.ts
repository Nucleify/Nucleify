import { defineNuxtRouteMiddleware, useNuxtApp } from 'nuxt/app'

import { isSupportedLocale } from '../utils/fetch_locale_messages'
import { ensureLocaleTranslations } from '../utils/translations'

export default defineNuxtRouteMiddleware(async (to) => {
  const lang = to.params.lang
  if (typeof lang !== 'string' || !isSupportedLocale(lang)) return

  const nuxtApp = useNuxtApp()
  await ensureLocaleTranslations(nuxtApp, lang)
})
