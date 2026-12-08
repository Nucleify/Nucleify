import type { NuxtApp } from 'nuxt/app'
import { defineNuxtPlugin, useRuntimeConfig } from 'nuxt/app'

import {
  registerNucColors,
  registerNucDarkMode,
  registerNucGlobals,
} from '@shared_modules'
import { registerNucCms } from '@shared_modules/nuc_cms/nuc_cms'
import { registerNucLanguages } from '@shared_modules/nuc_languages/nuc_languages'

export default defineNuxtPlugin({
  name: 'modules-registration',
  enforce: 'pre',
  setup(nuxtApp: NuxtApp) {
    const config = useRuntimeConfig()
    const assetPrefix =
      String(config.public.appEnv || '') === 'production'
        ? ''
        : String(config.public.appUrl || '')

    registerNucGlobals(nuxtApp.vueApp, { assetPrefix })
    registerNucColors(nuxtApp.vueApp)
    registerNucDarkMode(nuxtApp.vueApp)
    registerNucLanguages(nuxtApp)
    registerNucCms(nuxtApp.vueApp)
  },
})
