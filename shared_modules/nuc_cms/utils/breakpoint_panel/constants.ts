import type { BreakpointVisibility } from '../../cms/merge_props'

/** Investor / company deal panel — cube hidden on mobile by default. */
export const DEFAULT_SHOW_CUBE: BreakpointVisibility = {
  mobile: false,
  tablet: true,
  desktop: true,
}

export const DEFAULT_SHOW_GLANCE: BreakpointVisibility = {
  mobile: true,
  tablet: false,
  desktop: true,
}

/** Home hero module board — cube on every breakpoint. */
export const DEFAULT_SHOW_CUBE_HOME: BreakpointVisibility = {
  mobile: true,
  tablet: true,
  desktop: true,
}

export const DEFAULT_SHOW_GLANCE_HOME: BreakpointVisibility = {
  mobile: false,
  tablet: false,
  desktop: true,
}
