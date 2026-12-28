import { injectFontPreloads, PRELOAD_TAGS } from '../font_preloads'

import { defineNitroPlugin } from 'nitropack/runtime'

export default defineNitroPlugin((nitroApp) => {
  if (import.meta.dev || PRELOAD_TAGS.length === 0) return

  nitroApp.hooks.hook('render:html' as never, injectFontPreloads as never)
})
