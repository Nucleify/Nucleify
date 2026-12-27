import { clearMotionStyles } from './clear_motion_styles'
import { settleHeroBits } from './settle_hero_bits'
import { settleVisibleShellPanels } from './settle_visible_shell_panels'

/**
 * Iris off / skipped wipe: paint chrome + first slide immediately.
 * Animation revert leaves rail/hero at opacity 0; CSS hide rules need a settle.
 */
export function settleNoIrisShell(root: HTMLElement): void {
  const chrome = [
    root.querySelector<HTMLElement>('.nuc-rail'),
    root.querySelector<HTMLElement>('.nuc-nav'),
    root.querySelector<HTMLElement>('.nuc-shear'),
  ]
  for (const el of chrome) {
    if (!el) continue
    clearMotionStyles(el)
    el.style.opacity = '1'
  }

  const heroBits = Array.from(
    root.querySelectorAll<HTMLElement>(
      '.nuc-hero-eyebrow, .nuc-hero-mark, .nuc-hero-brand, .nuc-hero-headline, .nuc-hero-support, .nuc-hero-cta, .nuc-hero-panel, .nuc-thank-you-title, .nuc-thank-you-support, .nuc-thank-you-cta, .nuc-thank-you-cube'
    )
  )
  settleHeroBits(heroBits)
  for (const brand of Array.from(
    root.querySelectorAll<HTMLElement>('.nuc-hero-brand, .nuc-thank-you-title')
  )) {
    brand.classList.remove('is-decoding')
  }

  settleVisibleShellPanels(root)
}
