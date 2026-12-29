import { PROGRAMMATIC_ATTR } from './constants'
import { findSectionEl } from './find_section_el'
import { scrollSectionOffset } from './scroll_section_offset'

/**
 * Rail / CTA section jumps. Mandatory snap + CSS smooth fight mid-flight;
 * long jumps use instant scroll, short jumps stay smooth with snap held off.
 */
export function scrollSection(root: HTMLElement, sectionId: string): void {
  const scroller = root.querySelector<HTMLElement>('.nuc-scroller')
  const target = findSectionEl(root, sectionId)
  if (!target) return

  if (!scroller) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return
  }

  const top = scrollSectionOffset(scroller, target)
  const useSmooth =
    Math.abs(scroller.scrollTop - top) <= scroller.clientHeight * 1.35
  let done = false

  const restoreChrome = () => {
    scroller.removeAttribute(PROGRAMMATIC_ATTR)
    scroller.style.removeProperty('scroll-snap-type')
    requestAnimationFrame(() => {
      scroller.style.removeProperty('scroll-behavior')
    })
  }

  const finish = () => {
    if (done) return
    done = true
    scroller.removeEventListener('scrollend', finish)
    scroller.style.scrollBehavior = 'auto'
    scroller.scrollTop = top
    requestAnimationFrame(() => {
      scroller.scrollTop = top
      requestAnimationFrame(() => {
        scroller.scrollTop = top
        restoreChrome()
      })
    })
  }

  scroller.setAttribute(PROGRAMMATIC_ATTR, '1')
  scroller.style.scrollSnapType = 'none'
  scroller.style.scrollBehavior = 'auto'

  if (!useSmooth) {
    scroller.scrollTop = top
    finish()
    return
  }

  scroller.addEventListener('scrollend', finish)
  window.setTimeout(finish, 900)
  scroller.scrollTo({ top, behavior: 'smooth' })
}
