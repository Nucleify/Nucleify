import { useCookie } from 'nuxt/app'
import type { Ref } from 'vue'
import { watch } from 'vue'

import { readBrowserCookie } from './read_browser_cookie'
import { darkModeState } from './state'
import { applyDarkMode } from '../apply_dark_mode'

import { COOKIE_KEY, COOKIE_MAX_AGE } from '../../constants'
import type { UseDarkModeInterface } from '../../types/interfaces'

export function useDarkMode(): UseDarkModeInterface {
  const isDark = useCookie<boolean>(COOKIE_KEY, {
    default: () => true,
    maxAge: COOKIE_MAX_AGE,
    path: '/',
    sameSite: 'lax',
  }) as unknown as Ref<boolean>

  if (import.meta.client) {
    const actual = readBrowserCookie()
    if (isDark.value !== actual) {
      isDark.value = actual
    }

    applyDarkMode(isDark.value)

    if (!darkModeState.clientWatchRegistered) {
      watch(isDark, (value) => {
        applyDarkMode(value)
      })
      darkModeState.clientWatchRegistered = true
    }
  }

  function toggleDarkMode(): void {
    isDark.value = !isDark.value
  }

  return { isDark, toggleDarkMode }
}
