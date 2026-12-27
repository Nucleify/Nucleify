import { TALL_EXTRA_PX } from './constants'

export function isTall(scroller: HTMLElement, section: HTMLElement): boolean {
  return section.offsetHeight > scroller.clientHeight + TALL_EXTRA_PX
}
