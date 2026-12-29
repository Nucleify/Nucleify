import { findSectionEl } from './find_section_el'
import { getScroller } from './get_scroller'
import { leadingSection } from './leading_section'
import { scrollSectionOffset } from './scroll_section_offset'

export function observeActiveSection(
  root: HTMLElement,
  sectionIds: readonly string[],
  onChange: (id: string) => void,
  options?: { initialId?: string | null }
): () => void {
  if (!sectionIds.length) return () => undefined

  const scroller = getScroller(root)
  const resolveSections = (): Array<{ id: string; el: HTMLElement }> =>
    sectionIds
      .map((id) => {
        const el = findSectionEl(root, id)
        return el ? { id, el } : null
      })
      .filter((row): row is { id: string; el: HTMLElement } => Boolean(row))

  const preferred = options?.initialId
  let activeId =
    preferred && sectionIds.includes(preferred)
      ? preferred
      : (sectionIds[0] ?? '')
  onChange(activeId)

  const pickActiveId = (): string | null => {
    const sections = resolveSections()
    if (!sections.length) return null

    const viewTop = scroller.scrollTop
    const viewHeight = scroller.clientHeight
    const viewBottom = viewTop + viewHeight

    if (viewHeight > 0) {
      let bestId: string | null = null
      let bestVisible = 0
      for (const row of sections) {
        const top = scrollSectionOffset(scroller, row.el)
        const height = row.el.offsetHeight
        if (height <= 0) continue
        const visible =
          Math.min(viewBottom, top + height) - Math.max(viewTop, top)
        if (visible > bestVisible) {
          bestVisible = visible
          bestId = row.id
        }
      }
      if (bestId) return bestId
    }

    const lead = leadingSection(scroller)
    if (lead) {
      const match = sections.find((row) => row.el === lead)
      if (match) return match.id
    }
    return null
  }

  let rafId = 0
  let disposed = false

  const sync = () => {
    rafId = 0
    if (disposed) return
    const nextId = pickActiveId()
    if (nextId && nextId !== activeId) {
      activeId = nextId
      onChange(activeId)
    }
  }

  const scheduleSync = () => {
    if (disposed || rafId) return
    rafId = requestAnimationFrame(sync)
  }

  scroller.addEventListener('scroll', scheduleSync, { passive: true })
  scroller.addEventListener('scrollend', sync, { passive: true })
  window.addEventListener('resize', scheduleSync, { passive: true })

  const mutationObserver = new MutationObserver(scheduleSync)
  mutationObserver.observe(scroller, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-section-id'],
  })

  const resizeObserver =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(scheduleSync)
      : null
  resizeObserver?.observe(scroller)

  scheduleSync()

  return () => {
    disposed = true
    if (rafId) {
      cancelAnimationFrame(rafId)
      rafId = 0
    }
    scroller.removeEventListener('scroll', scheduleSync)
    scroller.removeEventListener('scrollend', sync)
    window.removeEventListener('resize', scheduleSync)
    mutationObserver.disconnect()
    resizeObserver?.disconnect()
  }
}
