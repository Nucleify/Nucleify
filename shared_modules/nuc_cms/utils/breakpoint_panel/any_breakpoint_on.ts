import type { BreakpointVisibility } from '../../cms/merge_props'

export function anyBreakpointOn(v: BreakpointVisibility): boolean {
  return v.mobile || v.tablet || v.desktop
}
