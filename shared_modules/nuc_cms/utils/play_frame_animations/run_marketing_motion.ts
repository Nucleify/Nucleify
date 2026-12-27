import { bindMagneticPointer } from './bind_magnetic_pointer'
import type { AnimeApi } from './types'
import {
  clearFadeWipe,
  clearMotionStyles,
  fadeWipeAnimation,
  openShellIris,
  playCipherDecode,
  prepareFadeWipe,
  q,
  qa,
  settleHeroBits,
  track,
} from '../frame_motion'
import {
  bindHeroScrollReveal,
  markShellScrollReady,
} from '../frame_section_reveal'

import type { MarketingFrameBoot } from '../../types/frame'

export async function runMarketingMotion(
  root: HTMLElement,
  cleanups: Array<() => void>,
  finishBoot: () => void,
  preset: MarketingFrameBoot,
  anime: AnimeApi
): Promise<void> {
  let heroBooted = false
  const markHeroBooted = () => {
    heroBooted = true
  }

  const compactMax = preset.compactMaxWidth ?? 960
  const compact = window.matchMedia(`(max-width: ${compactMax}px)`).matches
  const bits = preset.bits ?? {}
  const nav = preset.includeNav ? q(root, bits.nav ?? '.nuc-nav') : null
  const rail = q(root, bits.rail ?? '.nuc-rail')
  const eyebrow = q(root, bits.eyebrow ?? '.nuc-hero-eyebrow')
  const mark = q(root, bits.mark ?? '.nuc-hero-mark')
  const brand = q(root, preset.cipher.selector)
  const headline = q(root, bits.headline ?? '.nuc-hero-headline')
  const support = q(root, bits.support ?? '.nuc-hero-support')
  const cta = q(root, bits.cta ?? '.nuc-hero-cta')
  const panel = q(root, bits.panel ?? '.nuc-hero-panel')

  for (const el of [
    nav,
    rail,
    eyebrow,
    mark,
    brand,
    headline,
    support,
    cta,
    panel,
    ...qa(root, preset.clearExtra ?? ''),
  ]) {
    clearMotionStyles(el)
  }

  const irisBoot = openShellIris(root, cleanups, {
    compact,
    ...preset.iris,
  })
  // Reveal under the wipe only after open has been armed (not while waiting
  // for anime/font chunks).
  root.classList.add('nuc-iris-live')
  // First section must settle during the wipe (section SCSS starts at opacity 0).
  markShellScrollReady(root)

  const { animate, createTimeline, stagger } = anime

  if (!compact) {
    for (const el of [nav, rail, eyebrow, mark, panel]) {
      if (el) el.style.opacity = '0'
    }
    if (headline) prepareFadeWipe(headline)
    if (support) prepareFadeWipe(support)
    if (cta) prepareFadeWipe(cta)
  }

  const finalBrand = brand?.textContent?.trim() || preset.cipher.fallbackText
  // Compact: decode during iris so CSS opacity:0 on brand does not sit empty.
  if (brand) {
    playCipherDecode({
      target: brand,
      text: finalBrand,
      cleanups,
      animate,
      glyphClass: preset.cipher.glyphClass,
      durationBase: preset.cipher.durationBase,
      durationStep: preset.cipher.durationStep,
      delayBase: compact ? 0 : preset.cipher.delayBase,
      delayStep: compact ? 0 : preset.cipher.delayStep,
      settleMs: preset.cipher.settleMs,
      deferStartMs: compact ? 100 : preset.cipher.deferStartMs,
    })
  }

  const hasHeroAssemble = Boolean(
    eyebrow || mark || brand || headline || support || cta || panel
  )

  const waitIrisOpen = async (): Promise<void> => {
    if (!irisBoot) return
    const ms = compact ? 900 : 1700
    await new Promise<void>((resolve) => {
      const t = window.setTimeout(resolve, ms)
      cleanups.push(() => window.clearTimeout(t))
    })
  }

  if (compact || !hasHeroAssemble) {
    await waitIrisOpen()
    finishBoot()
    markHeroBooted()
  }

  const clearHeroFilters = () => {
    for (const el of [eyebrow, mark, panel]) {
      el?.style.removeProperty('filter')
    }
  }

  let scrollReady = false
  const openScrollReveals = () => {
    if (scrollReady) return
    scrollReady = true
    bindHeroScrollReveal(root, {
      compact,
      cleanups,
      animate,
      stagger,
      heroBooted: () => heroBooted,
      bits: { eyebrow, mark, panel, headline, support, cta },
    })
  }

  const finishBootAndBind = () => {
    finishBoot()
    openScrollReveals()
  }

  const timeline = createTimeline({
    defaults: { ease: 'outExpo' },
    onComplete: () => {
      finishBootAndBind()
      markHeroBooted()
      clearHeroFilters()
      settleHeroBits(
        [eyebrow, mark, brand, panel].filter((el): el is HTMLElement =>
          Boolean(el)
        )
      )
    },
  })
  track(cleanups, timeline)

  if (!compact) {
    if (nav) {
      timeline.add(
        nav,
        {
          opacity: [0, 1],
          y: [-28, 0],
          filter: ['blur(12px)', 'blur(0px)'],
          duration: 900,
        },
        0
      )
    }

    if (rail) {
      timeline.add(
        rail,
        {
          opacity: [0, 1],
          x: [24, 0],
          filter: ['blur(10px)', 'blur(0px)'],
          duration: 900,
        },
        180
      )
    }

    if (eyebrow) {
      timeline.add(
        eyebrow,
        {
          opacity: [0, 1],
          y: [-12, 0],
          duration: 700,
        },
        40
      )
    }

    if (mark) {
      mark.style.opacity = '0'
      timeline.add(
        mark,
        {
          opacity: [0, 1],
          scale: [0.55, 1],
          rotate: [-10, 0],
          duration: 1150,
          ease: 'outBack',
        },
        60
      )
    }
  }

  if (headline && !compact) {
    track(
      cleanups,
      animate(headline, {
        ...fadeWipeAnimation(1150, 240),
        onComplete: () => clearFadeWipe(headline),
      })
    )
  }
  if (support && !compact) {
    track(
      cleanups,
      animate(support, {
        ...fadeWipeAnimation(1150, 340),
        onComplete: () => clearFadeWipe(support),
      })
    )
  }
  if (cta && !compact) {
    track(
      cleanups,
      animate(cta, {
        ...fadeWipeAnimation(1150, 440),
        onComplete: () => clearFadeWipe(cta),
      })
    )
  }
  if (panel && !compact) {
    timeline.add(
      panel,
      {
        opacity: [0, 1],
        x: [48, 0],
        filter: ['blur(14px)', 'blur(0px)'],
        duration: 1100,
        ease: 'outExpo',
      },
      320
    )
  }

  if (!compact) bindMagneticPointer(root, animate, cleanups)

  if (compact) {
    openScrollReveals()
    return
  }

  const safety = window.setTimeout(() => {
    finishBootAndBind()
    markHeroBooted()
    clearHeroFilters()
    settleHeroBits(
      [eyebrow, mark, brand, panel].filter((el): el is HTMLElement =>
        Boolean(el)
      )
    )
    if (headline) clearFadeWipe(headline)
    if (support) clearFadeWipe(support)
    if (cta) clearFadeWipe(cta)
  }, 3000)
  cleanups.push(() => window.clearTimeout(safety))
}
