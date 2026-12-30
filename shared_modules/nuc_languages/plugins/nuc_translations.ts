import { addRouteMiddleware, defineNuxtPlugin } from 'nuxt/app'

import translationsGlobalMiddleware from '../middlewares/translations.global'
import { preloadTranslations } from '../utils/translations'

export default defineNuxtPlugin({
  name: 'nuc_translations',
  dependsOn: ['i18n:plugin'],
  parallel: false,
  async setup(nuxtApp) {
    addRouteMiddleware('translations', translationsGlobalMiddleware, {
      global: true,
    })
    await preloadTranslations(nuxtApp)
  },
})
