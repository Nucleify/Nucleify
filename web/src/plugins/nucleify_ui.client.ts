import { defineNuxtPlugin } from 'nuxt/app'

import { resolveThemeMode, setupNui } from '@shared_modules'

export default defineNuxtPlugin({
  name: 'nucleify_ui',
  enforce: 'pre',
  async setup() {
    await setupNui({
      palette: 'nuxt',
      mode: resolveThemeMode(),
      loadFonts: false,
    })
  },
})
