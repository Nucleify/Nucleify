import { defineNuxtPlugin } from 'nuxt/app'

import { resolveThemeMode, setupNui } from 'nuc_ui'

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
