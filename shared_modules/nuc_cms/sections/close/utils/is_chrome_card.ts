export function isChromeCard(item: HTMLElement): boolean {
  const shadow = getComputedStyle(item).boxShadow
  return Boolean(shadow && shadow !== 'none')
}
