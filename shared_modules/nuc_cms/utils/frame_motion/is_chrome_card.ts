/** Cards with border glow - CSS mask clips box-shadow and chops 1px borders. */
export function isChromeCard(item: HTMLElement): boolean {
  const shadow = getComputedStyle(item).boxShadow
  return Boolean(shadow && shadow !== 'none')
}
