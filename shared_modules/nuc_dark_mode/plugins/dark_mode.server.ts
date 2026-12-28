import { defineNuxtPlugin, useHead } from 'nuxt/app'

import { DARK_MODE_SCRIPT } from '../constants'

export default defineNuxtPlugin(() => {
  if (import.meta.server) {
    useHead({
      script: [{ innerHTML: DARK_MODE_SCRIPT }],
    })
  }
})
