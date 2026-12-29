import { applyChrome } from './apply_chrome'
import { captureSlideIndex } from './capture_slide_index'
import { VARIANT_BY_SLUG } from './constants'
import { identityKey } from './identity_key'
import { mergeLiveSections } from './merge_live_sections'
import { normalizeSections } from './normalize_sections'
import { orderKey } from './order_key'
import type { useFramePage } from '../use_frame_page'

import type { PreviewLivePayload } from '../../cms/preview_live'

/**
 * Apply admin live edits.
 * - Same sections, props only → mutate in place (no motion reboot)
 * - Same sections, reordered → reorder array + soft-reveal tick (no iris)
 * - Add/remove/type change with shared rows → soft-settle current slide
 * - Total identity wipe → full replace (layout may reboot motion)
 */
export function applyLivePayload(
  frame: ReturnType<typeof useFramePage>,
  slug: string,
  payload: PreviewLivePayload,
  titleRef: { value: string }
) {
  const next = normalizeSections(payload.sections)
  const prev = frame.value.sections
  titleRef.value = String(payload.title || slug)

  const chrome = {
    enableIris: payload.enableIris !== false,
    showMenu: payload.showMenu === true,
    menuSlug: String(payload.menuSlug || 'primary').trim() || 'primary',
    showRail: payload.showRail !== false,
    showShear: payload.showShear !== false,
    showFooter: payload.showFooter !== false,
    footerMenuSlug: String(payload.footerMenuSlug || '').trim(),
    footerTemplate: String(payload.footerTemplate || 'home').trim() || 'home',
    template: String(payload.template || 'rail').trim() || 'rail',
    variant: VARIANT_BY_SLUG[slug] ?? 'auto',
  }

  if (prev.length === next.length && identityKey(prev) === identityKey(next)) {
    const reordered = mergeLiveSections(prev, next)

    const reorderedIds = orderKey(reordered)
    const orderChanged = reorderedIds !== orderKey(prev)
    if (orderChanged) {
      // Keep the same slide number — freeze + soft-reorder before DOM patch.
      const idx = captureSlideIndex({ softReorder: true })
      frame.value.softRevealMode = null
      frame.value.preserveSlideIndex = idx
      frame.value.preserveSectionId =
        reordered[idx]?.id ?? prev[idx]?.id ?? null
      frame.value.sections = reordered
      frame.value.softRevealTick = (frame.value.softRevealTick ?? 0) + 1
    }

    applyChrome(frame, chrome)
    return
  }

  const hasContinuity = prev.some((p) =>
    next.some((n) => n.id === p.id && n.type === p.type)
  )
  if (hasContinuity) {
    const prevIndex = captureSlideIndex()
    const currentId = prev[prevIndex]?.id
    const merged = mergeLiveSections(prev, next)
    const appended =
      next.length === prev.length + 1 &&
      prev.every((p) => next.some((n) => n.id === p.id && n.type === p.type))
    const wasOnLast = prev.length === 0 || prevIndex >= prev.length - 1
    // Follow a newly appended section only from the last slide — otherwise
    // stay put (avoids jumping through every panel from mid-page).
    let slideIndex: number
    let revealMode: 'append' | null = null
    if (appended && wasOnLast) {
      slideIndex = merged.length - 1
      revealMode = 'append'
    } else if (currentId) {
      slideIndex = merged.findIndex((s) => s.id === currentId)
    } else {
      slideIndex = prevIndex
    }
    if (slideIndex < 0) {
      slideIndex = Math.min(Math.max(0, merged.length - 1), prevIndex)
    }
    frame.value.softMotionOnly = true
    frame.value.softRevealMode = revealMode
    frame.value.preserveSlideIndex = slideIndex
    frame.value.preserveSectionId = merged[slideIndex]?.id ?? null
    if (revealMode !== 'append') {
      const root = document.querySelector('.nuc-frame') as HTMLElement | null
      if (root) root.dataset.softReorder = '1'
    }
    frame.value.sections = merged
    frame.value.softRevealTick = (frame.value.softRevealTick ?? 0) + 1
    applyChrome(frame, chrome)
    return
  }

  frame.value = {
    sections: next,
    railAriaLabel: 'Sections',
    variant: chrome.variant,
    pending: false,
    template: chrome.template,
    enableIris: chrome.enableIris,
    showMenu: chrome.showMenu,
    menuSlug: chrome.menuSlug,
    showRail: chrome.showRail,
    showShear: chrome.showShear,
    showFooter: chrome.showFooter,
    footerMenuSlug: chrome.footerMenuSlug,
    footerTemplate: chrome.footerTemplate,
    softRevealTick: frame.value.softRevealTick ?? 0,
  }
}
