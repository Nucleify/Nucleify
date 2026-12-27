import type { NucHomeModuleLaneId } from '../../cms/defaults/content/home'

export type Options = {
  /** When set, cycle focus while not paused/hovering. */
  intervalMs?: number
  initial?: NucHomeModuleLaneId
  /** Lock auto-rotate after a manual face click (default true). */
  pauseOnFocus?: boolean
  /** Respect prefers-reduced-motion / audit (default true when interval set). */
  respectReducedMotion?: boolean
}
