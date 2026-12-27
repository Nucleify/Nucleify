import { END_SLACK_PX } from './constants'
import { panelsOf } from './panels_of'
import { scrollSectionOffset } from './scroll_section_offset'

export function leadingSection(scroller: HTMLElement): HTMLElement | null {
  const panels = panelsOf(scroller)
  if (!panels.length) return null

  const top = scroller.scrollTop
  let current = panels[0]!
  for (const panel of panels) {
    if (scrollSectionOffset(scroller, panel) <= top + END_SLACK_PX)
      current = panel
    else break
  }
  return current
}
