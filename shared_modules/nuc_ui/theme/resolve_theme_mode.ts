import type { ThemeMode } from './types'

export function resolveThemeMode(): ThemeMode {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.classList.contains('p-dark')
    ? 'dark'
    : 'light'
}
