/* Must match `.nuc-stack-item` --sx/--sy/--sr so settle does not jump. */
export const STACK_LATTICE_REST = [
  { x: -4, y: 2, r: -2.5 },
  { x: 6, y: -6, r: 2 },
  { x: 3, y: 4, r: 1.5 },
  { x: -3, y: -4, r: -1.5 },
  { x: -6, y: 4, r: -1.5 },
  { x: 6, y: 0, r: 2 },
  { x: 0, y: 4, r: -1 },
] as const

export const FRAME_SCROLL_READY = 'nuc-frame-scroll-ready'
/** Live creator reorder — replay this panel's entrance without full frame boot. */
export const FRAME_REPLAY_REVEAL = 'nuc-frame-replay-reveal'
