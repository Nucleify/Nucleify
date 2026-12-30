import type { NuxtApp } from 'nuxt/app'
import { useState } from 'nuxt/app'

import { STATE_KEY } from './constants'
import type { TranslationMessages } from './types'

export function getTranslationState(
  nuxtApp: NuxtApp
): ReturnType<typeof useState<TranslationMessages>> {
  return useState<TranslationMessages>(STATE_KEY, () => ({}))
}
