import { clearFadeWipe } from './clear_fade_wipe'
import { REVEAL_SETTLE_SELECTORS } from './constants'

export function settlePanelContents(panel: HTMLElement): void {
  panel.style.opacity = '1'
  // Always clear known wipe targets — anime revert drops inline opacity and
  // CSS `opacity: 0` wins again, which leaves icons blank after reorder.
  for (const el of Array.from(
    panel.querySelectorAll<HTMLElement>(REVEAL_SETTLE_SELECTORS)
  )) {
    clearFadeWipe(el)
  }
  const bits = Array.from(panel.querySelectorAll<HTMLElement>('*'))
  for (const el of bits) {
    const inline = el.style.opacity
    const numeric = inline === '' ? Number.NaN : Number.parseFloat(inline)
    const hiddenInline = Number.isFinite(numeric) && numeric < 0.95
    const hiddenComputed =
      !hiddenInline && inline === '' && getComputedStyle(el).opacity === '0'
    if (!hiddenInline && !hiddenComputed) continue
    clearFadeWipe(el)
  }
  panel.classList.add('is-reveal-settled')
}
