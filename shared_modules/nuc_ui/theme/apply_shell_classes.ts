import { SHELL_CLASSES } from './constants'

/** Stable order: shell then `p-dark` - matches Next root layout (avoids hydration mismatch). */
export function applyShellClasses(
  el: Element,
  shell: string,
  syncDark: boolean,
  dark: boolean
): void {
  if (syncDark) {
    if (dark) el.classList.add('p-dark')
    else el.classList.remove('p-dark')
  }
  for (const c of SHELL_CLASSES) {
    if (c !== shell) el.classList.remove(c)
  }
  el.classList.add(shell)
}
