import { defineNuxtPlugin } from 'nuxt/app'

import { resolveThemeMode, setupNui } from '@shared_modules'

import { prism } from 'nucleify-ui/themes/prism'

export default defineNuxtPlugin({
  name: 'nucleify_ui',
  enforce: 'pre',
  async setup() {
    await setupNui({
      preset: prism,
      mode: resolveThemeMode(),
      loadFonts: false,
    })
  },
})
