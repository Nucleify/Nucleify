import { END_SLACK_PX } from './constants'
import { sectionMaxScroll } from './section_max_scroll'

export function atSectionBottom(
  scroller: HTMLElement,
  section: HTMLElement
): boolean {
  return (
    scroller.scrollTop >= sectionMaxScroll(scroller, section) - END_SLACK_PX
  )
}
