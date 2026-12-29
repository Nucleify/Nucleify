import { clearFadeWipe } from './clear_fade_wipe'
import { clearPitchOverrides } from './clear_pitch_overrides'
import { fadeWipeAnimation } from './fade_wipe_animation'
import { prefersReducedMotion } from './prefers_reduced_motion'
import { prepareFadeWipe } from './prepare_fade_wipe'

import { isAutomatedAudit } from '../../../utils/is_lab'

/**
 * After closing the contact form, reveal pitch copy + CTA with the same
 * fade-wipe used by section cards (skip CSS pitch fade/slide).
 */
export async function playClosePitchReveal(
  section: HTMLElement
): Promise<void> {
  if (prefersReducedMotion() || isAutomatedAudit()) return

  const pitch = section.querySelector<HTMLElement>('.nuc-close-pitch')
  const items = Array.from(
    section.querySelectorAll<HTMLElement>('.nuc-close-copy, .nuc-close-cta')
  )
  if (!pitch || items.length === 0) return

  // Own the return: no CSS pitch fade fighting the wipe.
  pitch.style.transition = 'none'
  pitch.style.opacity = '1'
  pitch.style.visibility = 'visible'
  pitch.style.transform = 'none'
  pitch.style.pointerEvents = 'auto'

  let animate: typeof import('animejs').animate
  let stagger: typeof import('animejs').stagger
  try {
    ;({ animate, stagger } = await import('animejs'))
  } catch {
    clearPitchOverrides(pitch)
    return
  }

  for (const item of items) prepareFadeWipe(item)

  await new Promise<void>((resolve) => {
    animate(items, {
      ...fadeWipeAnimation(1150, stagger(100)),
      onComplete: () => {
        for (const item of items) clearFadeWipe(item)
        clearPitchOverrides(pitch)
        resolve()
      },
    })
  })
}
