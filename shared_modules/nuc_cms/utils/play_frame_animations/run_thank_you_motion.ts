import type { AnimeApi } from './types'
import {
  clearMotionStyles,
  openShellIris,
  playCipherDecode,
  q,
  type Revertible,
  setVar,
  track,
} from '../frame_motion'
import { markShellScrollReady } from '../frame_section_reveal'

import type { ThankYouFrameBoot } from '../../types/frame'

export async function runThankYouMotion(
  root: HTMLElement,
  cleanups: Array<() => void>,
  finishBoot: () => void,
  preset: ThankYouFrameBoot,
  anime: AnimeApi
): Promise<void> {
  const compactMax = preset.compactMaxWidth ?? 767
  const compact = window.matchMedia(`(max-width: ${compactMax}px)`).matches
  setVar(root, '--frame-iris-x', '50%')
  setVar(root, '--frame-iris-y', '38%')
  const irisBoot = openShellIris(root, cleanups, {
    compact,
    ...preset.iris,
    setOrigin: false,
  })
  root.classList.add('nuc-iris-live')
  markShellScrollReady(root)

  const title = q(root, preset.bits.title)
  const support = q(root, preset.bits.support)
  const cta = q(root, preset.bits.cta)
  const cube = q(root, preset.bits.cube)

  for (const el of [title, support, cta, cube]) {
    if (el) el.style.opacity = '0'
  }

  const { animate, createTimeline } = anime
  const finalTitle =
    title?.getAttribute('aria-label')?.trim() ||
    title?.textContent?.trim() ||
    preset.cipher.fallbackText

  if (title && !compact) {
    playCipherDecode({
      target: title,
      text: finalTitle,
      cleanups,
      animate,
      glyphClass: preset.cipher.glyphClass,
      durationBase: preset.cipher.durationBase,
      durationStep: preset.cipher.durationStep,
      delayBase: preset.cipher.delayBase,
      delayStep: preset.cipher.delayStep,
      settleMs: preset.cipher.settleMs,
      deferStartMs: preset.cipher.deferStartMs,
    })
  } else if (title) {
    title.classList.remove('is-decoding')
  }

  const done = () => {
    finishBoot()
  }

  const timeline = createTimeline({
    defaults: { ease: 'outExpo' },
    onComplete: done,
  })

  if (title) {
    timeline.add(
      title,
      {
        opacity: [0, 1],
        duration: 420,
        delay: irisBoot ? 220 : 40,
      },
      0
    )
  }
  if (support) {
    timeline.add(
      support,
      {
        opacity: [0, 1],
        y: [14, 0],
        duration: 560,
        delay: irisBoot ? 520 : 220,
      },
      0
    )
  }
  if (cta) {
    timeline.add(
      cta,
      {
        opacity: [0, 1],
        y: [12, 0],
        duration: 520,
        delay: irisBoot ? 640 : 300,
      },
      0
    )
  }
  if (cube) {
    timeline.add(
      cube,
      {
        opacity: [0, 1],
        scale: [0.92, 1],
        duration: 700,
        delay: irisBoot ? 280 : 80,
      },
      0
    )
  }

  track(cleanups, timeline as Revertible)

  const safety = window.setTimeout(done, irisBoot ? 2200 : 1400)
  cleanups.push(() => window.clearTimeout(safety))
  cleanups.push(() => {
    for (const el of [title, support, cta, cube]) clearMotionStyles(el)
  })
}
