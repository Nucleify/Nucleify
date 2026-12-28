export function applyDarkClass(
  el: Element,
  syncDark: boolean,
  dark: boolean
): void {
  if (syncDark) {
    if (dark) el.classList.add('p-dark')
    else el.classList.remove('p-dark')
  }
}
