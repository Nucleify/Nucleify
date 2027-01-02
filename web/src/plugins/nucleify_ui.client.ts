import { defineNuxtPlugin } from 'nuxt/app'

import { setupNui } from '@shared_modules'

import { registerRainbowLoader } from 'nucleify-ui/theme'
import { prism } from 'nucleify-ui/themes/prism'

export default defineNuxtPlugin({
  name: 'nucleify_ui',
  enforce: 'pre',
  async setup() {
    registerRainbowLoader(() => import('nui-rainbow'))
    await setupNui({
      preset: prism,
      loadFonts: false,
    })
  },
})
