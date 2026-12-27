import { createSectionBinder } from './create_section_binder'
import type { AnimeApi } from './types'
import {
  clearFadeWipe,
  fadeWipeAnimation,
  prepareFadeWipe,
  q,
  settleHeroBits,
  track,
} from '../frame_motion'

/** Hero scroll re-entry after boot — still owned by the shell player. */
export function bindHeroScrollReveal(
  root: HTMLElement,
  opts: {
    compact: boolean
    cleanups: Array<() => void>
    animate: AnimeApi['animate']
    stagger: AnimeApi['stagger']
    heroBooted: () => boolean
    bits: {
      eyebrow: HTMLElement | null
      mark: HTMLElement | null
      panel: HTMLElement | null
      headline: HTMLElement | null
      support: HTMLElement | null
      cta: HTMLElement | null
    }
  }
): void {
  const scroller = q(root, '.nuc-scroller') ?? root
  const { bindSection } = createSectionBinder({
    scroller,
    compact: opts.compact,
    cleanups: opts.cleanups,
  })

  const hero = q(root, '.nuc-hero')
  const heroBits = [opts.bits.eyebrow, opts.bits.mark, opts.bits.panel].filter(
    (el): el is HTMLElement => Boolean(el)
  )
  const heroWipeBits = [
    opts.bits.headline,
    opts.bits.support,
    opts.bits.cta,
  ].filter((el): el is HTMLElement => Boolean(el))

  const { animate, stagger } = opts

  bindSection(
    hero,
    {
      prepare: () => {
        if (!opts.heroBooted()) return
        for (const item of heroBits) {
          item.style.opacity = '0'
          item.style.filter = 'blur(10px)'
          item.style.removeProperty('translate')
        }
        for (const item of heroWipeBits) prepareFadeWipe(item)
      },
      settle: () => {
        settleHeroBits(heroBits)
        for (const item of heroWipeBits) clearFadeWipe(item)
      },
      play: (local) => {
        if (!opts.heroBooted()) return
        if (heroBits.length) {
          track(
            local,
            animate(heroBits, {
              opacity: [0, 1],
              filter: ['blur(10px)', 'blur(0px)'],
              duration: 700,
              delay: stagger(60),
              ease: 'outExpo',
              onComplete: () => settleHeroBits(heroBits),
            })
          )
        }
        if (heroWipeBits.length) {
          track(
            local,
            animate(heroWipeBits, {
              ...fadeWipeAnimation(1150, stagger(100)),
              onComplete: () => {
                for (const item of heroWipeBits) clearFadeWipe(item)
              },
            })
          )
        }
      },
    },
    { prepareOnBind: false, skipInitialSync: true, replayOnCompact: false }
  )
}
