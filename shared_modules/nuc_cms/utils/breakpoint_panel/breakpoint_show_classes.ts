import type { BreakpointVisibility } from '../../cms/merge_props'

/** CSS hooks: `show-cube-mobile`, `show-glance-tablet`, … */
export function breakpointShowClasses(
  kind: 'cube' | 'glance',
  v: BreakpointVisibility
): Record<string, boolean> {
  return {
    [`show-${kind}-mobile`]: v.mobile,
    [`show-${kind}-tablet`]: v.tablet,
    [`show-${kind}-desktop`]: v.desktop,
  }
}
