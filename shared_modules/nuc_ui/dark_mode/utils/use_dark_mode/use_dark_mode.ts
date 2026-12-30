import { useCookie, useState } from 'nuxt/app'

import { cookieGetItem, cookieSetItem } from '@shared_modules'

import { applyDarkMode } from '../apply_dark_mode'

import { COOKIE_KEY } from '../../constants'
import type { UseDarkModeInterface } from '../../types/interfaces'

export function useDarkMode(): UseDarkModeInterface {
  const isDark = useState<boolean>(
    COOKIE_KEY,
    () =>
      useCookie<boolean>(COOKIE_KEY, { default: () => true, readonly: true })
        .value
  )

  if (import.meta.client) {
    isDark.value = cookieGetItem(COOKIE_KEY) !== 'false'
    applyDarkMode(isDark.value)
  }

  function toggleDarkMode(): void {
    isDark.value = !isDark.value
    cookieSetItem(COOKIE_KEY, String(isDark.value))
    applyDarkMode(isDark.value)
  }

  return { isDark, toggleDarkMode }
}
