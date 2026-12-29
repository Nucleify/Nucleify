import { DARK_CLASS } from '../constants'

export function applyDarkMode(value: boolean): void {
  if (typeof window === 'undefined') return

  const html = document.documentElement
  if (value) {
    html.classList.add(DARK_CLASS)
  } else {
    html.classList.remove(DARK_CLASS)
  }
}
