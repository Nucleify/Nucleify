import { scrollSectionOffset } from './scroll_section_offset'

export function sectionMaxScroll(
  scroller: HTMLElement,
  section: HTMLElement
): number {
  return Math.max(
    0,
    scrollSectionOffset(scroller, section) +
      section.offsetHeight -
      scroller.clientHeight
  )
}
