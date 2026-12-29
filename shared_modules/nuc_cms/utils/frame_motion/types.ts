import type { animate as AnimeAnimate } from 'animejs'

export type Revertible = {
  revert?: () => unknown
  pause?: () => unknown
  cancel?: () => unknown
}

export type OpenShellIrisOptions = {
  compact?: boolean
  /** Override open delay; default compact 40 / desktop 80. */
  delayMs?: number
  /** When false, leave iris origin CSS vars alone (page owns them). */
  setOrigin?: boolean
}

export type CipherDecodeOptions = {
  target: HTMLElement
  text: string
  cleanups: Array<() => void>
  animate: typeof AnimeAnimate
  glyphClass?: string
  durationBase?: number
  durationStep?: number
  delayBase?: number
  delayStep?: number
  settleMs?: number
  /**
   * When set, start after double-rAF + this many ms (home/pitch).
   * When null/undefined, start immediately (thank-you).
   */
  deferStartMs?: number | null
}
