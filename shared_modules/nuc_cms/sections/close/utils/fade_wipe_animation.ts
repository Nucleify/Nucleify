import { WIPE_SHIFT, WIPE_SKEW } from '../constants'

import type { TweenParamValue } from 'animejs'

export function fadeWipeAnimation(duration: number, delay: TweenParamValue) {
  return {
    '--frame-wipe': [0, 1],
    opacity: [0, 1],
    x: [WIPE_SHIFT, 0],
    skewX: [WIPE_SKEW, 0],
    duration,
    delay,
    ease: 'outExpo' as const,
  }
}
