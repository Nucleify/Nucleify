import { PROGRAMMATIC_ATTR } from './constants'

/** Freeze scroller so DOM reorder cannot scroll-anchor to a moved section. */
export function freezeScrollerForReorder(root: HTMLElement): void {
  const scroller = root.querySelector<HTMLElement>('.nuc-scroller')
  if (!scroller) return
  scroller.setAttribute(PROGRAMMATIC_ATTR, '1')
  scroller.style.overflowAnchor = 'none'
  scroller.style.scrollBehavior = 'auto'
  scroller.style.scrollSnapType = 'none'
}
