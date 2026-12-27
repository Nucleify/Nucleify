import { STACK_LATTICE_REST } from './constants'
import { createSectionBinder } from './create_section_binder'
import { loadAnime } from './load_anime'
import {
  clearFadeWipe,
  fadeWipeAnimation,
  prepareFadeWipe,
  q,
  qa,
  track,
  WIPE_SHIFT,
  WIPE_SKEW,
} from '../frame_motion'

import type {
  CopyStageRevealSpec,
  FrameSectionRevealSpec,
  MaskRevealSpec,
  StackLatticeRevealSpec,
} from '../../types/frame'

export async function bindShellSectionReveal(
  root: HTMLElement,
  section: HTMLElement,
  spec: FrameSectionRevealSpec,
  cleanups: Array<() => void>,
  compactMaxWidth: number
): Promise<void> {
  const anime = await loadAnime()
  if (!anime) return

  const scroller = q(root, '.nuc-scroller') ?? root
  const compact = window.matchMedia(`(max-width: ${compactMaxWidth}px)`).matches
  const { bindSection } = createSectionBinder({ scroller, compact, cleanups })
  const { animate, stagger } = anime

  const firstSection = scroller.querySelector(
    ':scope > .nuc-panel, :scope > .nuc-section, :scope > section, :scope > [class*="nuc-"]'
  )
  // Hero assemble is owned by shell boot — skip section reveal there.
  // Any other first slide (pillars, stack, …) plays wipe with the iris.
  const isHeroInitial =
    section === firstSection &&
    (section.classList.contains('nuc-hero') ||
      Boolean(section.querySelector('.nuc-hero')))
  const sectionOptions = {
    // Hide targets as soon as reveal binds — CSS covers the pre-bind gap.
    prepareOnBind: !isHeroInitial,
    skipInitialSync: isHeroInitial,
    replayOnCompact: false,
  }

  const settleMask = (items: HTMLElement[]) => {
    for (const item of items) clearFadeWipe(item)
  }
  const markSettled = () => section.classList.add('is-reveal-settled')

  const binders: Record<FrameSectionRevealSpec['kind'], () => void> = {
    mask: () => {
      const sel = (spec as MaskRevealSpec).items
      if (!qa(section, sel).length) return
      bindSection(
        section,
        {
          prepare: () => {
            for (const item of qa(section, sel)) prepareFadeWipe(item)
          },
          settle: () => {
            settleMask(qa(section, sel))
            markSettled()
          },
          play: (local) => {
            const items = qa(section, sel)
            track(
              local,
              animate(items, {
                ...fadeWipeAnimation(1150, stagger(100)),
                onComplete: () => {
                  settleMask(qa(section, sel))
                  markSettled()
                },
              })
            )
          },
        },
        sectionOptions
      )
    },

    'copy-stage': () => {
      const {
        copy: copySel,
        stage: stageSel,
        stageDelay,
      } = spec as CopyStageRevealSpec
      const copy = qa(section, copySel)
      const stage = q(section, stageSel)
      if (!copy.length && !stage) return

      const settle = () => {
        settleMask(copy)
        if (stage) {
          stage.style.opacity = '1'
          stage.style.filter = 'none'
          stage.style.transform = 'none'
        }
        markSettled()
      }

      bindSection(
        section,
        {
          prepare: () => {
            for (const item of copy) prepareFadeWipe(item)
            if (stage) {
              stage.style.opacity = '0'
              stage.style.transform = `translate3d(${WIPE_SHIFT}px, 0, 0) skewX(${WIPE_SKEW}deg)`
            }
          },
          settle,
          play: (local) => {
            if (copy.length) {
              track(
                local,
                animate(copy, {
                  ...fadeWipeAnimation(1150, stagger(100)),
                  onComplete: () => settleMask(copy),
                })
              )
            }
            if (stage) {
              track(
                local,
                animate(stage, {
                  opacity: [0, 1],
                  x: [WIPE_SHIFT, 0],
                  skewX: [WIPE_SKEW, 0],
                  duration: 1150,
                  delay: stageDelay ?? 400,
                  ease: 'outExpo',
                  onComplete: settle,
                })
              )
              return
            }
            const settleTimer = window.setTimeout(settle, 1400)
            local.push(() => window.clearTimeout(settleTimer))
          },
        },
        sectionOptions
      )
    },

    'stack-lattice': () => {
      const { mask, lattice } = spec as StackLatticeRevealSpec
      const stackMask = qa(section, mask)
      const stackLattice = qa(section, lattice)
      if (!stackMask.length && !stackLattice.length) return

      const settleStack = () => {
        // Always restore paint — leave() clearLocal() anime.revert() can put
        // inline opacity:0 back even after a prior settle; skipping restore then
        // leaves the stack blank on compact re-entry (CSS cannot beat inline).
        settleMask(stackMask)
        for (const item of stackLattice) {
          item.style.opacity = '1'
          item.style.filter = 'none'
          item.style.removeProperty('transform')
          item.style.removeProperty('translate')
          item.style.removeProperty('rotate')
          item.style.removeProperty('scale')
          item.style.removeProperty('will-change')
          item.classList.remove('nuc-anim-lattice')
        }
        markSettled()
      }

      bindSection(
        section,
        {
          prepare: () => {
            for (const item of stackMask) prepareFadeWipe(item)
            stackLattice.forEach((item, index) => {
              const rest = STACK_LATTICE_REST[index] ?? STACK_LATTICE_REST[0]!
              item.classList.add('nuc-anim-lattice')
              item.style.opacity = '0'
              // No scale — fractional scale + 1px border = flickering corners in Chrome.
              item.style.transform = `translate3d(${rest.x * 5}px, ${rest.y + 64}px, 0) rotate(${rest.r * 2.4}deg)`
              item.style.filter = ''
              item.style.clipPath = ''
            })
          },
          settle: settleStack,
          play: (local) => {
            const maskStagger = compact ? 60 : 100
            const maskDuration = compact ? 700 : 1150
            const spotlightIndex = stackMask.findIndex((el) =>
              el.classList.contains('nuc-stack-spotlight')
            )
            const latticeStart =
              Math.max(0, spotlightIndex) * maskStagger + (compact ? 120 : 200)
            const latticeStep = compact ? 50 : 90
            const latticeDuration = compact ? 900 : 1300
            const latticeDone =
              latticeStart +
              Math.max(0, stackLattice.length - 1) * latticeStep +
              latticeDuration

            const armSettle = () => {
              const id = window.setTimeout(settleStack, latticeDone + 80)
              local.push(() => window.clearTimeout(id))
            }

            if (stackMask.length) {
              track(
                local,
                animate(stackMask, {
                  ...fadeWipeAnimation(maskDuration, stagger(maskStagger)),
                  onComplete: () => settleMask(stackMask),
                })
              )
            }

            stackLattice.forEach((item, index) => {
              const rest = STACK_LATTICE_REST[index] ?? STACK_LATTICE_REST[0]!
              const isLast = index === stackLattice.length - 1
              track(
                local,
                animate(item, {
                  opacity: [0, 1],
                  x: [rest.x * 5, rest.x],
                  y: [rest.y + 64, rest.y],
                  rotate: [rest.r * 2.4, rest.r],
                  duration: latticeDuration,
                  delay: latticeStart + index * latticeStep,
                  ease: 'outElastic',
                  ...(isLast ? { onComplete: settleStack } : {}),
                })
              )
            })

            armSettle()
          },
        },
        sectionOptions
      )
    },
  }

  binders[spec.kind]()
}
