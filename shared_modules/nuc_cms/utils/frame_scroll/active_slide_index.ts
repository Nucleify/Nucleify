import { END_SLACK_PX } from './constants'
import { getScroller } from './get_scroller'
import { panelsOf } from './panels_of'
import { scrollSectionOffset } from './scroll_section_offset'

/** 0-based index of the panel currently pinned to the scroller top. */
export function activeSlideIndex(root: HTMLElement): number {
  const scroller = getScroller(root)
  const panels = panelsOf(scroller)
  if (!panels.length) return 0
  const top = scroller.scrollTop
  let idx = 0
  for (let i = 0; i < panels.length; i++) {
    if (scrollSectionOffset(scroller, panels[i]!) <= top + END_SLACK_PX) idx = i
    else break
  }
  return idx
}
