export type AnimeApi = {
  animate: typeof import('animejs').animate
  stagger: typeof import('animejs').stagger
}

export type BindSectionHandlers = {
  prepare: () => void
  play: (local: Array<() => void>) => void
  settle?: () => void
}

export type BindSectionOptions = {
  prepareOnBind?: boolean
  skipInitialSync?: boolean
  replayOnCompact?: boolean
}
