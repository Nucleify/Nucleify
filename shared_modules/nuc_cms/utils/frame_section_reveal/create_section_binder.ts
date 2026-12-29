import { FRAME_REPLAY_REVEAL } from './constants'
import type { BindSectionHandlers, BindSectionOptions } from './types'

export function createSectionBinder(opts: {
  scroller: HTMLElement
  compact: boolean
  cleanups: Array<() => void>
}) {
  const ioThresholds = Array.from({ length: 21 }, (_, i) => i / 20)

  const bindSection = (
    section: HTMLElement | null,
    handlers: BindSectionHandlers,
    options?: BindSectionOptions
  ) => {
    if (!section) return

    let visible = false
    let revealed = false
    let local: Array<() => void> = []

    const clearLocal = () => {
      for (const fn of local.reverse()) fn()
      local = []
    }

    const softReorder = () =>
      (section.closest('.nuc-frame') as HTMLElement | null)?.dataset
        .softReorder === '1'

    const prepare = () => {
      if (softReorder()) return
      section.classList.remove('is-reveal-settled')
      handlers.prepare()
    }

    const settle = () => {
      handlers.settle?.()
      section.classList.add('is-reveal-settled')
    }

    const enter = () => {
      if (visible) return
      if (softReorder()) {
        visible = true
        revealed = true
        settle()
        return
      }
      visible = true
      clearLocal()

      if (options?.skipInitialSync && !revealed) {
        revealed = true
        settle()
        return
      }
      if (revealed && opts.compact && options?.replayOnCompact !== true) {
        settle()
        return
      }

      prepare()
      handlers.play(local)
      revealed = true
    }

    const leave = () => {
      if (!visible) return
      // Soft reorder: ignore — prepare/revert would blank icons (CSS opacity 0).
      if (softReorder()) return
      visible = false
      clearLocal()
      if (opts.compact && options?.replayOnCompact !== true) {
        settle()
        return
      }
      prepare()
      // Reorder / scroll dips can land in the IO dead band (leave fired, enter
      // not yet) and leave opacity 0 on-screen — settle that mid-band only.
      requestAnimationFrame(() => {
        if (visible || softReorder()) return
        const rootRect = opts.scroller.getBoundingClientRect()
        const rect = section.getBoundingClientRect()
        const overlap =
          Math.min(rect.bottom, rootRect.bottom) -
          Math.max(rect.top, rootRect.top)
        const share =
          rootRect.height > 0 ? Math.max(0, overlap) / rootRect.height : 0
        if (share > 0.1 && share < 0.22) settle()
      })
    }

    const replay = (event: Event) => {
      event.preventDefault()
      clearLocal()
      visible = true
      // Intentional replay (live reorder / append) — bypass softReorder gate.
      section.classList.remove('is-reveal-settled')
      handlers.prepare()
      handlers.play(local)
      revealed = true
    }

    const observer = new IntersectionObserver(
      (entries) => {
        // Live reorder freezes binders — DOM moves must not prepare/play.
        if (softReorder()) return
        for (const entry of entries) {
          const share = entry.rootBounds?.height
            ? entry.intersectionRect.height / entry.rootBounds.height
            : 0
          if (entry.isIntersecting && share >= 0.22) enter()
          else if (share <= 0.1) leave()
        }
      },
      { root: opts.scroller, threshold: ioThresholds }
    )

    if (options?.prepareOnBind === true) prepare()
    observer.observe(section)
    section.addEventListener(FRAME_REPLAY_REVEAL, replay)

    // IO initial callback can lag behind programmatic rail jumps — sync once.
    requestAnimationFrame(() => {
      const rootRect = opts.scroller.getBoundingClientRect()
      const rect = section.getBoundingClientRect()
      const overlap =
        Math.min(rect.bottom, rootRect.bottom) -
        Math.max(rect.top, rootRect.top)
      const share =
        rootRect.height > 0 ? Math.max(0, overlap) / rootRect.height : 0
      if (share >= 0.22) enter()
    })

    opts.cleanups.push(() => {
      section.removeEventListener(FRAME_REPLAY_REVEAL, replay)
      clearLocal()
      visible = false
      revealed = false
      observer.disconnect()
    })
  }

  return { bindSection }
}
