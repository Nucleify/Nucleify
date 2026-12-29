import type { BreakpointVisibility } from '../../cms/merge_props'

/** Hero layout: collapse side panel when cube+glance are off at a breakpoint. */
export function heroPanelOffClasses(
  cube: BreakpointVisibility,
  glance: BreakpointVisibility
): Record<string, boolean> {
  const panelOn = (bp: keyof BreakpointVisibility) => cube[bp] || glance[bp]
  return {
    'is-cube-off-tablet': !panelOn('tablet'),
    'is-cube-off-desktop': !panelOn('desktop'),
  }
}
