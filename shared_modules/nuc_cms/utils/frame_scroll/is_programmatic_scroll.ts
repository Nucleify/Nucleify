import { PROGRAMMATIC_ATTR } from './constants'

export function isProgrammaticScroll(scroller: HTMLElement): boolean {
  return scroller.getAttribute(PROGRAMMATIC_ATTR) === '1'
}
