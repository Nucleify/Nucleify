import { isChromeCard } from './is_chrome_card'
import { WIPE_SHIFT, WIPE_SKEW } from '../constants'

export function prepareFadeWipe(item: HTMLElement): void {
  item.style.opacity = '0'
  item.style.transform = `translate3d(${WIPE_SHIFT}px, 0, 0) skewX(${WIPE_SKEW}deg)`
  item.style.removeProperty('clip-path')
  item.style.removeProperty('filter')
  item.style.removeProperty('box-shadow')

  if (isChromeCard(item)) {
    item.classList.remove('nuc-anim-mask')
    item.style.removeProperty('--frame-wipe')
    item.style.transition = 'none'
    return
  }

  item.classList.add('nuc-anim-mask')
  item.style.setProperty('--frame-wipe', '0')
}
