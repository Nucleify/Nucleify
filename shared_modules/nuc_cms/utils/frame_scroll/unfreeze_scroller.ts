import { PROGRAMMATIC_ATTR } from './constants'

/** Restore scroller chrome after a held freeze (append hard-cut). */
export function unfreezeScroller(root: HTMLElement): void {
  const scroller = root.querySelector<HTMLElement>('.nuc-scroller')
  if (!scroller) return
  scroller.removeAttribute(PROGRAMMATIC_ATTR)
  scroller.style.removeProperty('scroll-snap-type')
  scroller.style.removeProperty('scroll-behavior')
}
