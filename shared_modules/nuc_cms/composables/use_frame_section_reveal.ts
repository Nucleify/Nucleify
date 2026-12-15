import { nextTick, onBeforeUnmount, onMounted, type Ref } from 'vue'

import {
  type FrameSectionRevealSpec,
  scheduleShellSectionReveal,
} from '../utils/frame_section_reveal'

/** Vue `.value`, React `.current`, or a plain element after host convert. */
function resolveRootEl(rootRef: unknown): HTMLElement | null | undefined {
  if (!rootRef) return null
  if (typeof HTMLElement !== 'undefined' && rootRef instanceof HTMLElement)
    return rootRef
  if (typeof rootRef === 'object') {
    const box = rootRef as { value?: unknown; current?: unknown }
    if ('value' in box) {
      const v = box.value
      return v instanceof HTMLElement || v == null
        ? (v as HTMLElement | null | undefined)
        : null
    }
    if ('current' in box) {
      const v = box.current
      return v instanceof HTMLElement || v == null
        ? (v as HTMLElement | null | undefined)
        : null
    }
  }
  return null
}

/**
 * Bind scroll reveal for this section once the shell marks scroll-ready.
 * Pass the section root ref and a co-located motion spec.
 */
export function useFrameSectionReveal(
  rootRef: Ref<HTMLElement | null | undefined> | HTMLElement | null | undefined,
  spec: FrameSectionRevealSpec,
  compactMaxWidth = 960
): void {
  let stop: (() => void) | undefined

  onMounted(() => {
    void nextTick(() => {
      const el = resolveRootEl(rootRef)
      if (!el) return
      stop = scheduleShellSectionReveal(el, spec, compactMaxWidth)
    })
  })

  onBeforeUnmount(() => {
    stop?.()
    stop = undefined
  })
}
