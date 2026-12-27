import { freezeScrollerForReorder } from './freeze_scroller_for_reorder'
import { panelsOf } from './panels_of'
import { scrollSectionOffset } from './scroll_section_offset'
import { unfreezeScroller } from './unfreeze_scroller'

/** Jump to a slide by index without smooth scroll (keeps live-reorder steady). */
export function scrollToSlideIndex(
  root: HTMLElement,
  index: number,
  options?: { holdFreeze?: boolean }
): void {
  const scroller = root.querySelector<HTMLElement>('.nuc-scroller')
  if (!scroller) return
  const panels = panelsOf(scroller)
  if (!panels.length) return
  const panel = panels[Math.max(0, Math.min(index, panels.length - 1))]
  if (!panel) return
  freezeScrollerForReorder(root)
  scroller.scrollTop = scrollSectionOffset(scroller, panel)
  if (options?.holdFreeze) return
  requestAnimationFrame(() => {
    unfreezeScroller(root)
  })
}
