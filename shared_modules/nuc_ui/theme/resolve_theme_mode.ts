import type { ThemeMode } from 'nucleify-ui/theme'

export function resolveThemeMode(): ThemeMode {
  if (typeof document === 'undefined') return 'dark'
  return document.documentElement.classList.contains('p-dark')
    ? 'dark'
    : 'light'
}
