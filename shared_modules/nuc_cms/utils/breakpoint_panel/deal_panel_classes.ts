import { breakpointShowClasses } from './breakpoint_show_classes'

import type { BreakpointVisibility } from '../../cms/merge_props'

export function dealPanelClasses(
  cube: BreakpointVisibility,
  glance: BreakpointVisibility
): Record<string, boolean> {
  return {
    ...breakpointShowClasses('cube', cube),
    ...breakpointShowClasses('glance', glance),
  }
}
