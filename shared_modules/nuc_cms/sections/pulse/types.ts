export type PulseScaleState = {
  shellsActive: number
  showStatus: boolean
}

export type PulseScaleHost = {
  shellCount?: number
  apply: (state: PulseScaleState) => void
  prefersReducedMotion: () => boolean
}
